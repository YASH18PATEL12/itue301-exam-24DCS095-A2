require('dotenv').config();
const mongoose=require('mongoose'),bcrypt=require('bcryptjs');
const Hub=require('./models/Hub'),Customer=require('./models/Customer');
(async()=>{
 await mongoose.connect(process.env.MONGO_URI);
 await Hub.deleteMany({});
 await Hub.insertMany([
  {name:'Ahmedabad Central Hub',city:'Ahmedabad',pincode:'380001',isOperational:true},
  {name:'Surat Sorting Hub',city:'Surat',pincode:'395003',isOperational:true},
  {name:'Vadodara Hub',city:'Vadodara',pincode:'390001',isOperational:false}
 ]);
 const hash=await bcrypt.hash('Agent@123',10);
 await Customer.findOneAndUpdate({email:'agent@swiftparcel.com'},{name:'Demo Agent',email:'agent@swiftparcel.com',password:hash,role:'agent'},{upsert:true,new:true});
 console.log('Seeded 3 hubs and demo agent');await mongoose.disconnect();
})().catch(e=>{console.error(e);process.exit(1);});
