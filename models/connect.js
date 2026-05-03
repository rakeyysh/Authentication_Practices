const mongoose = require("mongoose");

const mongoURL = "mongodb://127.0.0.1:27017/Knight";



const connectDB = async ()=>{

    try {
        await mongoose.connect(mongoURL);
        console.log("DataBase Connected Successfully!!");
        
    } catch (error) {
        console.log("error is ",error);
        
    }
}

module.exports = connectDB;