import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'
import Employee from '../models/Employee.js'
import User from '../models/User.js'
import Department from '../models/Department.js'
import { asyncHandler } from '../utils/asyncHandler.js'

const fields = ['fullName', 'email', 'phone', 'employeeId', 'department', 'designation', 'joiningDate', 'status']
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function employeeInput(body) {
  const input = {}
  for (const field of fields) {
    if (body[field] !== undefined) input[field] = typeof body[field] === 'string' ? body[field].trim() : body[field]
  }
  if (input.email) input.email = input.email.toLowerCase()
  if (input.employeeId) input.employeeId = input.employeeId.toUpperCase()
  return input
}

function validateEmployee(input, partial = false) {
  const required = ['fullName', 'email', 'phone', 'employeeId', 'department', 'designation', 'joiningDate', 'status']
  for (const field of required) {
    if (!partial && !input[field]) return `${field} is required`
  }
  if (input.email && !emailPattern.test(input.email)) return 'Enter a valid email address'
  if (input.status && !['Active', 'Inactive'].includes(input.status)) return 'Status must be Active or Inactive'
  if (input.joiningDate && Number.isNaN(Date.parse(input.joiningDate))) return 'Joining date is invalid'
  if (input.department && !mongoose.isValidObjectId(input.department)) return 'Department is invalid'
  return null
}

export const listEmployees = asyncHandler(async (req, res) => {
  const query = req.user.role === 'admin' ? {} : { _id: req.user.employee?._id }
  const employees = await Employee.find(query).populate('department', 'name').sort({ createdAt: -1 })
  res.json({ success: true, data: employees })
})

export const getEmployee = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid employee identifier' })
  }
  if (req.user.role !== 'admin' && req.user.employee?._id.toString() !== req.params.id) {
    return res.status(403).json({ success: false, message: 'You can only view your own profile' })
  }
  const employee = await Employee.findById(req.params.id).populate('department', 'name')
  if (!employee) return res.status(404).json({ success: false, message: 'Employee not found' })
  res.json({ success: true, data: employee })
})

export const createEmployee = asyncHandler(async (req, res) => {
  const input = employeeInput(req.body)
  const validationError = validateEmployee(input)
  if (validationError) return res.status(400).json({ success: false, message: validationError })
  const password = typeof req.body.initialPassword === 'string' ? req.body.initialPassword : ''
  if (password.length < 8) {
    return res.status(400).json({ success: false, message: 'Initial password must be at least 8 characters' })
  }
  const department = await Department.findById(input.department)
  if (!department) return res.status(400).json({ success: false, message: 'Selected department does not exist' })
  if (await User.exists({ email: input.email })) {
    return res.status(409).json({ success: false, message: 'Email is already in use' })
  }

  const user = await User.create({
    name: input.fullName,
    email: input.email,
    password: await bcrypt.hash(password, 12),
    role: 'employee',
  })
  try {
    const employee = await Employee.create(input)
    user.employee = employee._id
    await user.save()
    await employee.populate('department', 'name')
    return res.status(201).json({ success: true, data: employee })
  } catch (error) {
    await User.findByIdAndDelete(user._id)
    throw error
  }
})

export const updateEmployee = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid employee identifier' })
  }
  const input = employeeInput(req.body)
  const validationError = validateEmployee(input, true)
  if (validationError) return res.status(400).json({ success: false, message: validationError })
  if (input.department && !(await Department.exists({ _id: input.department }))) {
    return res.status(400).json({ success: false, message: 'Selected department does not exist' })
  }

  const employee = await Employee.findById(req.params.id)
  if (!employee) return res.status(404).json({ success: false, message: 'Employee not found' })
  const account = await User.findOne({ employee: employee._id })
  if (input.email && input.email !== employee.email && await User.exists({ email: input.email, _id: { $ne: account?._id } })) {
    return res.status(409).json({ success: false, message: 'Email is already in use' })
  }
  Object.assign(employee, input)
  await employee.save()
  if (account) {
    if (input.email) account.email = input.email
    if (input.fullName) account.name = input.fullName
    await account.save()
  }
  await employee.populate('department', 'name')
  res.json({ success: true, data: employee })
})

export const deleteEmployee = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid employee identifier' })
  }
  const employee = await Employee.findByIdAndDelete(req.params.id)
  if (!employee) return res.status(404).json({ success: false, message: 'Employee not found' })
  await User.deleteOne({ employee: employee._id })
  res.json({ success: true, data: { id: employee._id } })
})
