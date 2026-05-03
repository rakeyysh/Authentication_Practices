const express = require("express");
const session = require("express-session");


const Admin = express.Router();
const auth = require("../middleware/auth");
const role = require("../middleware/role");

Admin.get('/private',auth,role,async(req,res)=>{

    try {

        return res.status(201).json({message:"You 're on protected route using admin role"});
        
    } catch (error) {
        
        return res.status(401);
    }
})

module.exports = Admin;