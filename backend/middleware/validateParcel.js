module.exports = (req,res,next) => {
  const {destinationCity,weightKg,serviceType} = req.body;
  if (!destinationCity || typeof destinationCity !== 'string' || !destinationCity.trim())
    return res.status(400).json({success:false,message:'Destination city is required'});
  if (typeof weightKg !== 'number' || weightKg < 0.1 || weightKg > 30)
    return res.status(400).json({success:false,message:'Weight must be between 0.1 and 30 kg'});
  if (serviceType && !['standard','express'].includes(serviceType))
    return res.status(400).json({success:false,message:'Invalid service type'});
  next();
};
