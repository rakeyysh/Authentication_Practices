
const role = (req,res,next)=>{

    

    if(req.session.user.role !== "admin") return res.status(401).json({message:"access denied"}); 

    next();

}
module.exports = role;