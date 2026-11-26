import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { connectDB } from './config/db.js'
import authRoutes from './routes/authRoutes.js'
import employeeRoutes from './routes/employeeRoutes.js'
import departmentRoutes from './routes/departmentRoutes.js'
import { errorHandler, notFound } from './middleware/errorHandler.js'

if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is required')

const app = express()
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }))
app.use(express.json({ limit: '1mb' }))
app.get('/api/health', (req, res) => res.json({ success: true, data: { status: 'ok' } }))
app.use('/api/auth', authRoutes)
app.use('/api/employees', employeeRoutes)
app.use('/api/departments', departmentRoutes)
app.use(notFound)
app.use(errorHandler)

const port = Number(process.env.PORT) || 5000
await connectDB()
  .then(() => app.listen(port, () => console.log(`StaffHub API listening on port ${port}`)))
  .catch((error) => {
    console.error('Unable to start StaffHub API:', error)
    process.exitCode = 1
  })
