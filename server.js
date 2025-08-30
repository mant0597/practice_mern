const express=require("express");
const mongoose=require("mongoose");
const Course=require("./CourseSchema")
const bcrypt = require("bcrypt");
const User=require("./UserSchema");
const jwt = require("jsonwebtoken");
const app=express();
app.use(express.json());
const JWT_SECRET = "manthan";
mongoose.connect("mongodb://localhost:27017/coursedb").then(()=>console.log("Database connected"))
.catch(err=>console.log("error connecting database",err));
app.post("/sign-up",async (req,res)=>{
    try{
        const {email,password,username}=req.body;
        const existingUser=await User.findOne({$or:[{email},{username}]});
        if(existingUser){
            return res.status(409).json({success:false,message:"User already exists"})
        }
        const salt=10;
        const hashedpassword=await bcrypt.hash(password,salt);
        const user= await User.create({
            email,password:hashedpassword,username
        })
        res.status(201).json({success:true,message:"Signed Up Successfully",data:{email:user.email,username:user.username}})
    }catch(err){
        console.log(err);
    }
})
app.get("/sign-in",async (req,res)=>{
    try{
        const {email,password,username}=req.body;
        const user=await User.findOne({
            $or:[{email},{username}]
        });
         if (!user) {
            return res.status(400).json({ success: false, message: "User not found" });
        }
        const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "1h" });
         res.status(200).json({
            success: true,
            message: "Signed in successfully",
            data: {username:user.username,token}
        });
    }catch(err){
        console.log(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
})
function authMiddleware(req, res, next) {
  const authHeader = req.headers["authorization"];
  if (!authHeader) {
    return res
      .status(401)
      .json({ success: false, message: "No token provided" });
  }

  const token = authHeader.split(" ")[1];
  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res
        .status(403)
        .json({ success: false, message: "Invalid or expired token" });
    }
    req.userId = decoded.id;
    next();
  });
}
app.get("/course",authMiddleware,(req,res,next)=>{
    res.send("got course");
});
app.post("/add-course",authMiddleware,async (req,res,next)=>{
   try{
    const course=await Course.create(req.body);
    res.status(201).json({ success: true,
      message: "Course added successfully",data:course});
   }catch(err){
    console.log(err);
   }
})

app.listen(3000,()=>{
    console.log("server connected to port 3000");
})
