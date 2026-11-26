import 'dotenv/config'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import { connectDB } from '../config/db.js'
import User from '../models/User.js'
import Department from '../models/Department.js'
import Employee from '../models/Employee.js'

async function seed() {
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env before seeding')
  }
  if (process.env.ADMIN_PASSWORD.length < 8) {
    throw new Error('ADMIN_PASSWORD must be at least 8 characters')
  }
  const demoPassword = process.env.DEMO_EMPLOYEE_PASSWORD
  if (demoPassword && demoPassword.length < 8) {
    throw new Error('DEMO_EMPLOYEE_PASSWORD must be at least 8 characters')
  }
  await connectDB()

  const email = process.env.ADMIN_EMAIL.trim().toLowerCase()
  await User.updateOne(
    { email },
    {
      $set: { name: process.env.ADMIN_NAME || 'StaffHub Administrator', role: 'admin' },
      $setOnInsert: { email, password: await bcrypt.hash(process.env.ADMIN_PASSWORD, 12), employee: null },
    },
    { upsert: true },
  )

  const sampleDepartments = [
    { name: 'Engineering', description: 'Product engineering and platform' },
    { name: 'People & Culture', description: 'People operations' },
    { name: 'Marketing', description: 'Brand and growth' },
  ]
  for (const departmentData of sampleDepartments) {
    const department = await Department.findOneAndUpdate(
      { name: departmentData.name },
      { $setOnInsert: departmentData },
      { upsert: true, new: true },
    )
    if (!(await Employee.exists({ employeeId: `SH-${departmentData.name === 'Engineering' ? '001' : departmentData.name === 'Marketing' ? '003' : '002'}` }))) {
      const employeeId = `SH-${departmentData.name === 'Engineering' ? '001' : departmentData.name === 'Marketing' ? '003' : '002'}`
      const emailAddress = `demo.${departmentData.name === 'Engineering' ? 'engineer' : departmentData.name === 'Marketing' ? 'marketer' : 'people'}@staffhub.local`
      if (!(await User.exists({ email: emailAddress }))) {
        const account = await User.create({
          name: departmentData.name === 'Engineering' ? 'Jordan Lee' : departmentData.name === 'Marketing' ? 'Morgan Chen' : 'Taylor Brooks',
          email: emailAddress,
          password: await bcrypt.hash(demoPassword || process.env.ADMIN_PASSWORD, 12),
          role: 'employee',
        })
        const employee = await Employee.create({
          fullName: account.name,
          email: emailAddress,
          phone: '+1 555 010 2400',
          employeeId,
          department: department._id,
          designation: departmentData.name === 'Engineering' ? 'Software Engineer' : departmentData.name === 'Marketing' ? 'Marketing Specialist' : 'People Partner',
          joiningDate: new Date('2024-06-15'),
          status: 'Active',
        })
        account.employee = employee._id
        await account.save()
      }
    }
  }
  console.log('Admin and sample organization data are ready.')
}

seed()
  .catch((error) => {
    console.error('Seed failed:', error)
    process.exitCode = 1
  })
  .finally(async () => {
    if (mongoose.connection.readyState) await mongoose.disconnect()
  })
