require("dotenv").config();
const express = require("express");
const app = express();
const User = require("./routes/user");
const Users = require("./models/user");
const connect = require("./connect");
// const session = require("express-session");
const Blacklist = require("./models/blacklist");
const jwt = require("jsonwebtoken");

const bcrypt = require("bcrypt");
const auth = require("./middleware/auth");
const jwt_auth = require("./middleware/jwt_auth");
const cookieParser = require("cookie-parser");

const saltRounds = 10;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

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
app.set("view engine", "ejs");

app.get("/", (req, res) => {
  res.send("Login to Enter the app");
});

app.get("/login", (req, res) => {
  res.render("login");
});

app.get("/signup", (req, res) => {
  res.render("signup");
});

app.get("/logout", (req, res) => {
  res.render("logout");
});

app.post("/signup", async (req, res) => {
  try {
    if (!req.body) return res.status(401);
    let { name, email, password, role } = req.body;
    console.log(name, email, password, role);

    if (!name || !email || !password || !role)
      return res.status(401).json({ message: "error invalid" });

    password = await bcrypt.hash(password, saltRounds);

    await Users.create({ name, email, password, role });

    return res.status(201).json({ message: "Successful" });
  } catch (error) {
    console.log("error", error);
    return res.status(401).json({ message: "invalid error" });
  }
});

app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log(email, password);

    if (!email || !password)
      return res.status(400).json({ message: "fill passwords and emails" });

    const usertofind = await Users.findOne({ email });
    console.log(usertofind);
    if (!usertofind) {
      // res.redirect("/signup");
      return res.status(400).json({ message: "User not exist" });
    }

    console.log(usertofind.password);

    const result = await bcrypt.compare(password, usertofind.password);

    console.log(result);

    if (result == false) {
      //res.redirect("/login") ;
      return res.status(400).json({ message: "incorrect password!" });
    }

    // using session-based

    // req.session.user = {
    //   id : usertofind._id,
    //   name: usertofind.name,
    //   email: usertofind.email,
    //   role:usertofind.role
    // };

    // using jwt-based

    const accessToken = jwt.sign(
      {
        id: usertofind.id,
        name: usertofind.name,
        email: usertofind.email,
        role: usertofind.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN,
      },
    );

    const refreshToken = jwt.sign(
      {
        id: usertofind.id,
        name: usertofind.name,
        email: usertofind.email,
        role: usertofind.role,
      },
      process.env.JWT_REFRESH_SECRET,
      {
        expiresIn: process.env.JWT_REFRESH_EXPIRES,
      },
    );

    console.log("Token Here", accessToken);
    console.log("Refresh", refreshToken);

    res.cookie("refresh", refreshToken);
  

    return res
      .status(201)
      .json(accessToken, { message: "successful token" });

    //return res.status(201).json( {message:"Login Successful"});
  } catch (error) {
    console.log(error);
    return res.status(401).json({ message: "Error!!" });
  }
});

app.post("/logout",  async (req, res) => {
  //   if(!req.session.user) return res.status(401).json({message:"already Logged Out!!"});

  //   req.session.destroy((err)=>{
  //       if(err){
  //       return res.status(500).json({message:"Logout failed"});
  //   }

  //  res.clearCookie();
  //res.redirect("/");
  try {
    console.log(req.cookies);

    if(!req.cookies.refresh) return res.status(401).json({message:"already Logged Out!!"});

    res.clearCookie();

    return res.status(201).json({message:"Logged Out Successfully"});

    
  } catch (error) {
    return res.status(500).json({ message: "Unknown Error" });
  }
});

app.post("/refresh", async (req, res) => {
  try {
    console.log("refres",req.cookies);
    const refreshToken = req.cookies.refresh;
    if (!refreshToken)
      return res
        .status(401)
        .json({ message: "No refresh token for access token" });

        
        

    const refreshResult = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET,
    );

    console.log(refreshResult);

    const Usergenerate = await Users.findById(refreshResult.id);
        if(!Usergenerate) return res.status(401).json({message:"User no longer exist on DB"});

    const accessToken = jwt.sign(
      {
        id:refreshResult.id,
        name: refreshResult.name,
        email: refreshResult.email,
        role: refreshResult.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN,
      },
    );

    console.log("New",accessToken);
    return res.status(201).json(accessToken);
  } catch (error) {
    return res.status(500).json({ message: "Server Error from refresh" });
  }
});

app.use("/user", jwt_auth, User);

app.listen(PORT, () => {
  console.log(`server is listening at ${PORT}`);
});
