const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

router.post('/register',async(req,res,next)=>{
  try {
    const {name,email,password,phone} = req.body;
    if(!name || !email || !password) return res.status(400).json({success:false,message:'Name, email and password required'});
    const hash = await bcrypt.hash(password,10);
    const user = await Customer.create({name,email,password:hash,phone,role:'customer'});
    res.status(201).json({success:true,message:'Registered successfully'});
  } catch(e){next(e);}
});
router.post('/login',async(req,res,next)=>{
  try {
    const user = await Customer.findOne({email:req.body.email}).select('+password');
    if(!user || !(await bcrypt.compare(req.body.password,user.password)))
      return res.status(401).json({success:false,message:'Invalid email or password'});
    const token = jwt.sign({id:user._id,role:user.role},process.env.JWT_SECRET,{expiresIn:'1h'});
    res.json({success:true,token,customer:{id:user._id,name:user.name,email:user.email,role:user.role},role:user.role});
  } catch(e){next(e);}
});
module.exports = router;
