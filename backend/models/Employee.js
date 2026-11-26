import mongoose from 'mongoose'

const employeeSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true, maxlength: 120 },
  email: { type: String, required: true, lowercase: true, trim: true, unique: true },
  phone: { type: String, required: true, trim: true, maxlength: 30 },
  employeeId: { type: String, required: true, trim: true, uppercase: true, unique: true, maxlength: 30 },
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
  designation: { type: String, required: true, trim: true, maxlength: 100 },
  joiningDate: { type: Date, required: true },
  status: { type: String, enum: ['Active', 'Inactive'], default: 'Active', required: true },
  profileImage: { type: String, default: '' },
}, { timestamps: { createdAt: true, updatedAt: false } })

export default mongoose.model('Employee', employeeSchema)
