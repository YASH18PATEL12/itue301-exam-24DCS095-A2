const router = require('express').Router();
const NodeCache = require('node-cache');
const Hub = require('../models/Hub');
const {authGuard,authorize} = require('../middleware/auth');
const cache = new NodeCache({stdTTL:60});
router.get('/',async(req,res,next)=>{
  try {
    const key='hubs:all', saved=cache.get(key);
    if(saved){res.set('X-Cache','HIT');return res.json({success:true,data:saved});}
    const hubs=await Hub.find().sort({city:1});
    cache.set(key,hubs);
    res.set('X-Cache','MISS').json({success:true,data:hubs});
  } catch(e){next(e);}
});
router.patch('/:id',authGuard,authorize('agent'),async(req,res,next)=>{
  try {
    const hub=await Hub.findById(req.params.id);
    if(!hub)return res.status(404).json({success:false,message:'Hub not found'});
    hub.isOperational=!hub.isOperational; await hub.save(); cache.del('hubs:all');
    res.json({success:true,data:hub});
  } catch(e){next(e);}
});
module.exports=router;
