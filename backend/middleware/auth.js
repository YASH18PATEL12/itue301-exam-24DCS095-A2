const jwt = require('jsonwebtoken');
exports.authGuard = (req,res,next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({success:false,message:'Authentication required'});
  try {
    const decoded = jwt.verify(token,process.env.JWT_SECRET);
    req.user = {id:decoded.id,role:decoded.role};
    next();
  } catch { return res.status(401).json({success:false,message:'Invalid or expired token'}); }
};
exports.authorize = (...roles) => (req,res,next) => {
  if (!roles.includes(req.user.role)) return res.status(403).json({success:false,message:'Forbidden'});
  next();
};
