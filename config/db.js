const mongoose = require("mongoose");

// mongodb+srv://avinash123:avinash123@cluster0.vpai0h1.mongodb.net/test-db

const connectDB = async ()=>{
    const uri = process.env.MONGO_URI
    if(!uri)
        throw new Error("Missing MONGO URI")

    try{
        await mongoose.connect(uri)
        console.log('Connected to MongoDB');
    }catch(err){
        console.error('MongoDB connection error:', err);
        process.exit(1);
    }
}

module.exports = connectDB;