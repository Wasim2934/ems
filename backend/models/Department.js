import mongoose from 'mongoose'

const departmentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, unique: true, maxlength: 80 },
  description: { type: String, trim: true, maxlength: 300, default: '' },
}, { timestamps: { createdAt: true, updatedAt: false } })

export default mongoose.model('Department', departmentSchema)
