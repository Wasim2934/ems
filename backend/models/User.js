import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['admin', 'employee'], default: 'employee', required: true },
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', default: null },
}, { timestamps: { createdAt: true, updatedAt: false } })

export default mongoose.model('User', userSchema)
