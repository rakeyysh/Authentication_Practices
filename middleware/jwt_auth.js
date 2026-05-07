const jwt = require("jsonwebtoken");
require("dotenv").config();
const Blacklist = require("../models/blacklist");

const jwtfn = async (req,res,next)=> {

  try{  
const authHeader = req.headers.authorization;
// console.log("authHeader",authHeader);

if(!authHeader) return res.status(401).json({message:"authorization not exist"});

const token = authHeader.split(" ")[1];
 console.log("token from jwt_auth",token);

if(!token) return res.status(401).json({message:"Token not exist!!"});


const tokenUsed = await Blacklist.findOne({token});
//console.log(tokenUsed);

if(tokenUsed) return res.status(401).json({message:"Blacklisted this token"});


const result = jwt.verify(token,process.env.JWT_SECRET);

 req.user = result;
 req.token = token;
 req.rakesh = "Hi";
console.log(req.user);
 console.log(req.token);

 console.log(result);

next();
} catch(err){
    return res.status(500).json({message:"Unexpected Error!!"});
}}

module.exports = jwtfn;