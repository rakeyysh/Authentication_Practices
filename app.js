require("dotenv").config();
const express = require("express");
const app = express();
const User = require("./routes/user");
const Users = require("./models/user");
const connect = require("./connect")
// const session = require("express-session");
const Blacklist = require("./models/blacklist");
const jwt = require("jsonwebtoken");

const bcrypt = require("bcrypt");
const auth = require("./middleware/auth");
const jwt_auth = require("./middleware/jwt_auth");


const saltRounds = 10;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));



// app.use(session({
//   secret: "your_secret",
//   resave: false,
//   saveUninitialized: false,
//   cookie:{
//     maxAge : 1*60*1000
//   }
// }));



const PORT = 9001;
connect();
app.set("view engine","ejs");

app.get("/",(req,res)=>{
    res.send("Login to Enter the app");

})




app.get("/login",(req,res)=>{
    res.render("login");
})

app.get("/signup",(req,res)=>{
    res.render("signup");
})


app.get("/logout", (req,res)=>{
    res.render("logout");
})


app.post("/signup",async(req,res)=>{
  try{

  if(!req.body)return res.status(401);
  let {name,email,password,role} = req.body;
  console.log(name,email,password,role);

  if(!name ||!email ||!password ||!role) return res.status(401).json({message:"error invalid"});

    password = await bcrypt.hash(password,saltRounds);

  await Users.create({name,email,password,role});
  

return res.status(201).json({message:"Successful"});

  }catch(error){
    console.log("error",error);
    return res.status(401).json({message:"invalid error"});
  }    



})


app.post("/login",async(req,res)=>{

    try{

    const {email,password} = req.body;
    console.log(email, password);

    if(!email || !password) return res.status(400).json({message:"fill passwords and emails"});

     const usertofind = await Users.findOne({email});
     console.log(usertofind);
     if(!usertofind){

       // res.redirect("/signup");
        return res.status(400).json({message:"User not exist"});
    }

     
    
     console.log(usertofind.password);
        
      const result = await bcrypt.compare(password,usertofind.password);

      console.log(result);

      if(result == false) { 

       //res.redirect("/login") ;
       return  res.status(400).json({message:"incorrect password!"});
      }


    // using session-based

      // req.session.user = {
      //   id : usertofind._id,
      //   name: usertofind.name,
      //   email: usertofind.email,
      //   role:usertofind.role
      // };
       

      // using jwt-based

     const token =  jwt.sign(
       {
        name : usertofind.name,
        email: usertofind.email,
        role: usertofind.role

      },process.env.JWT_SECRET,
      {
        expiresIn:process.env.JWT_EXPIRES_IN
      }
      )

      console.log("Token Here",token);

      return res.status(201).json(token,{message:"successful token"});
    
     //return res.status(201).json( {message:"Login Successful"});
    }
    catch(error){
        console.log(error);
        return res.status(401).json({message:"Error!!"});

    }

})


app.post("/logout",jwt_auth,async(req,res)=>{

  //   if(!req.session.user) return res.status(401).json({message:"already Logged Out!!"});

  //   req.session.destroy((err)=>{
  //       if(err){
  //       return res.status(500).json({message:"Logout failed"});
  //   }

  //  res.clearCookie();
   //res.redirect("/");
   try{

     console.log(req.token);

   if(!req.token) return res.status(401).json({message:"already logged out!!"});

const toBlacklist = req.token;
const decode = jwt.decode(toBlacklist);
const expires = new Date (decode.exp*1000);
console.log(typeof(expires));


      await Blacklist.create({token:toBlacklist,expires:expires});
      console.log(jwt.decode(toBlacklist));


   return res.status(200).json({message:"logged out successfully!!"});
   }catch(error){
    return res.status(500).json({message:"Unknown Error"});
   }

    });
    










app.use("/user",jwt_auth,User);






app.listen(PORT,()=>{
    console.log(`server is listening at ${PORT}`);
})