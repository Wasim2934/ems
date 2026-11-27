import mongoose from 'mongoose'

export async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI)
    console.log("Connected to mongoDB successfully")
  } catch (error) { 
    console.error("Error connecting to mongoDB:", error)
    process.exit(1)
  }
}
