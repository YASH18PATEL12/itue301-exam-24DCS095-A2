const mongoose = require('mongoose');
const trackingEventSchema = new mongoose.Schema({
  status:{type:String,required:true},
  message:{type:String,required:true},
  location:{type:String,default:'SwiftParcel network'},
  timestamp:{type:Date,default:Date.now}
},{_id:false});
const parcelSchema = new mongoose.Schema({
  trackingId:{type:String,required:true,unique:true},
  customerId:{type:mongoose.Schema.Types.ObjectId,ref:'Customer',required:true},
  originHubId:{type:mongoose.Schema.Types.ObjectId,ref:'Hub',required:true},
  destinationCity:{type:String,required:true,trim:true},
  weightKg:{type:Number,required:true,min:0.1,max:30},
  serviceType:{type:String,enum:['standard','express'],default:'standard'},
  charge:{type:Number,required:true,min:0},
  status:{type:String,enum:['booked','in-transit','out-for-delivery','delivered','cancelled'],default:'booked'},
  trackingHistory:{type:[trackingEventSchema],default:[]}
},{timestamps:true});
parcelSchema.index({customerId:1,createdAt:-1});
parcelSchema.index({trackingId:1});
module.exports = mongoose.model('Parcel',parcelSchema);
