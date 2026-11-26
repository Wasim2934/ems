import mongoose from 'mongoose'
import Department from '../models/Department.js'
import Employee from '../models/Employee.js'
import { asyncHandler } from '../utils/asyncHandler.js'

function validate(body, partial = false) {
  if (!partial && (typeof body.name !== 'string' || !body.name.trim())) return 'Department name is required'
  if (body.name !== undefined && (typeof body.name !== 'string' || !body.name.trim())) return 'Department name is required'
  if (body.name && body.name.trim().length > 80) return 'Department name must be 80 characters or fewer'
  if (body.description !== undefined && (typeof body.description !== 'string' || body.description.length > 300)) {
    return 'Description must be 300 characters or fewer'
  }
  return null
}

export const listDepartments = asyncHandler(async (req, res) => {
  const departments = await Department.find().sort({ name: 1 })
  res.json({ success: true, data: departments })
})

export const createDepartment = asyncHandler(async (req, res) => {
  const error = validate(req.body)
  if (error) return res.status(400).json({ success: false, message: error })
  const department = await Department.create({
    name: req.body.name.trim(),
    description: typeof req.body.description === 'string' ? req.body.description.trim() : '',
  })
  res.status(201).json({ success: true, data: department })
})

export const updateDepartment = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid department identifier' })
  }
  const error = validate(req.body, true)
  if (error) return res.status(400).json({ success: false, message: error })
  const department = await Department.findById(req.params.id)
  if (!department) return res.status(404).json({ success: false, message: 'Department not found' })
  if (req.body.name !== undefined) department.name = req.body.name.trim()
  if (req.body.description !== undefined) department.description = req.body.description.trim()
  await department.save()
  res.json({ success: true, data: department })
})

export const deleteDepartment = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid department identifier' })
  }
  const department = await Department.findById(req.params.id)
  if (!department) return res.status(404).json({ success: false, message: 'Department not found' })
  if (await Employee.exists({ department: department._id })) {
    return res.status(409).json({ success: false, message: 'Move or remove its employees before deleting this department' })
  }
  await department.deleteOne()
  res.json({ success: true, data: { id: department._id } })
})
