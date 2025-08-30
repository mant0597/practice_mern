const mongoose=require("mongoose");
const courseSchema=new mongoose.Schema({
    courseName:{
        type:String,
        required:true,
    },
    courseAuthor:{
        type:String,
        required:true
    },
    coursePrice:{
        type:Number,
        required:true
    },
    courseCategory:{
        type:String,
        required:true,
        enum:["Technical","Medical","Economics","Finance","Arts","History"]
    }
})
module.exports=mongoose.model("Course",courseSchema);