const router = require('express').Router();
const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const {authGuard,authorize}=require('../middleware/auth');
const validateParcel=require('../middleware/validateParcel');
const events=require('../events/parcelEvents');
const FLOW=['booked','in-transit','out-for-delivery','delivered'];

router.post('/',authGuard,authorize('customer'),validateParcel,async(req,res,next)=>{
 try {
  const hub=await Hub.findById(req.body.originHubId);
  if(!hub || !hub.isOperational) return res.status(400).json({success:false,message:'Origin hub does not exist or is not operational'});
  const weight=Number(req.body.weightKg);
  const charge=Math.round((50+20*weight)*(req.body.serviceType==='express'?1.5:1));
  const trackingId='SP'+Date.now()+Math.floor(100+Math.random()*900);
  const parcel=await Parcel.create({trackingId,customerId:req.user.id,originHubId:hub._id,destinationCity:req.body.destinationCity,weightKg:weight,serviceType:req.body.serviceType||'standard',charge});
  const customer=await Customer.findById(req.user.id);
  events.emit('parcel-booked',{trackingId,destinationCity:parcel.destinationCity,email:customer.email});
  res.status(201).json({success:true,data:parcel});
 }catch(e){next(e);}
});
router.get('/my',authGuard,authorize('customer'),async(req,res,next)=>{
 try {const parcels=await Parcel.find({customerId:req.user.id}).populate('originHubId','name city').sort({createdAt:-1});res.json({success:true,data:parcels});}
 catch(e){next(e);}
});
router.patch('/:id/cancel',authGuard,async(req,res,next)=>{
 try {
  const p=await Parcel.findById(req.params.id);
  if(!p)return res.status(404).json({success:false,message:'Parcel not found'});
  if(String(p.customerId)!==req.user.id)return res.status(403).json({success:false,message:'Not parcel owner'});
  if(p.status!=='booked')return res.status(400).json({success:false,message:'Only booked parcels can be cancelled'});
  p.status='cancelled';await p.save();res.json({success:true,data:p});
 }catch(e){next(e);}
});
router.patch('/:id/status',authGuard,authorize('agent'),async(req,res,next)=>{
 try {
  const p=await Parcel.findById(req.params.id);
  if(!p)return res.status(404).json({success:false,message:'Parcel not found'});
  const current=FLOW.indexOf(p.status),nextStatus=req.body.status;
  if(FLOW.indexOf(nextStatus)!==current+1)return res.status(400).json({success:false,message:'Status must move forward exactly one step'});
  p.status=nextStatus;await p.save();res.json({success:true,data:p});
 }catch(e){next(e);}
});
module.exports=router;
