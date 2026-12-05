const rateLimit=require('express-rate-limit');module.exports=rateLimit({windowMs:900000,max:100});
