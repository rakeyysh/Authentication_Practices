const session = require("express-session");
const auth = (req,res,next)=>{

    
    if(!req.session.user){  return res.status(401).json({message:"Login fails"});}
   
next();

}

module.exports = auth;