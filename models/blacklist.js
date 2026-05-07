
const mongoose = require("mongoose");

const tokenSchema = new mongoose.Schema({


   token:{
    type : String,
    required : true
   },
   expires:{
      type: Date,
      required: true,
      expires:0
   }


},{timeStamp:true});


module.exports = mongoose.model("blacklist",tokenSchema);



