import { Router } from 'express'
import { createEmployee, deleteEmployee, getEmployee, listEmployees, updateEmployee } from '../controllers/employeeController.js'
import { protect, requireAdmin } from '../middleware/auth.js'

const router = Router()
router.use(protect)
router.get('/', listEmployees)
router.get('/:id', getEmployee)
router.post('/', requireAdmin, createEmployee)
router.put('/:id', requireAdmin, updateEmployee)
router.delete('/:id', requireAdmin, deleteEmployee)
export default router
