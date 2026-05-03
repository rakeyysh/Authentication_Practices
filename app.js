const express = require("express");
const app = express();
const User = require("./routes/user");
const Users = require("./models/user");
const connect = require("./models/connect")
const session = require("express-session");
const bcrypt = require("bcrypt");
const auth = require("./middleware/auth");

const saltRounds = 10;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));



app.use(session({
  secret: "your_secret",
  resave: false,
  saveUninitialized: false,
  cookie:{
    maxAge : 1*60*1000
  }
}));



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


      req.session.user = {
        id : usertofind._id,
        name: usertofind.name,
        email: usertofind.email,
        role:usertofind.role
      };
       
    
     return res.status(201).json( {message:"Login Successful"});
    }
    catch(error){
        console.log(error);
        return res.status(401).json({message:"Error!!"});

    }

})


app.post("/logout",async(req,res)=>{

    if(!req.session.user) return res.status(401).json({message:"already Logged Out!!"});

    req.session.destroy((err)=>{
        if(err){
        return res.status(500).json({message:"Logout failed"});
    }

   res.clearCookie();
   //res.redirect("/");
   return res.status(200).json({message:"logged out successfully!!"});

    });
    

})








app.use("/user",auth,User);






app.listen(PORT,()=>{
    console.log(`server is listening at ${PORT}`);
})