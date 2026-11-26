import { Router } from 'express'
import { createDepartment, deleteDepartment, listDepartments, updateDepartment } from '../controllers/departmentController.js'
import { protect, requireAdmin } from '../middleware/auth.js'

const router = Router()
router.use(protect)
router.get('/', listDepartments)
router.post('/', requireAdmin, createDepartment)
router.put('/:id', requireAdmin, updateDepartment)
router.delete('/:id', requireAdmin, deleteDepartment)
export default router
