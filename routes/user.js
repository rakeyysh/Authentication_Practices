const express = require("express");
const app = express();





const role = require("../middleware/role");
const User = express.Router();

User.get("/",(req,res)=>{
  
  res.send("this is first page after login");

})




User.get("/private",async(req,res)=>{

    try{
        return res.status(201).json({message:"You 're on Protected route check if u have have logged in or not and make sure you have logged in"});
    }catch(err){
       return res.status(401) ;  
    }
})


User.get("/inventory",role,async(req,res)=>{
  try {
    return res.status(201).json({message:"You re on inventory access for admin only"});
    
  } catch (error) {
    res.status(401);
    
  }
})
module.exports = User;