import { useEffect, useState } from 'react'
import { Building2, Pencil, Plus, Trash2, Users } from 'lucide-react'
import api from '../services/api'
import Modal from '../components/Modal'
import Toast from '../components/Toast'

const messageFrom = (error) => error.response?.data?.message || 'Something went wrong. Please try again.'

async function fetchDepartmentData() {
  const [departmentResponse, employeeResponse] = await Promise.all([api.get('/departments'), api.get('/employees')])
  return { departments: departmentResponse.data.data, employees: employeeResponse.data.data }
}

function DepartmentForm({ department, onSubmit, onCancel, saving, error }) {
  const [name, setName] = useState(department?.name || '')
  const [description, setDescription] = useState(department?.description || '')
  return <form className="entity-form" onSubmit={(event) => {
    event.preventDefault()
    onSubmit({ name, description })
  }}>
    <label>Department name<input autoFocus required maxLength="80" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Customer Success" /></label>
    <label>Description <span className="field-hint">Optional</span><textarea rows="3" maxLength="300" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="A short description of this department" /></label>
    {error && <div className="form-error" role="alert">{error}</div>}
    <div className="form-actions"><button type="button" className="button button-quiet" onClick={onCancel}>Cancel</button><button className="button button-primary" disabled={saving}>{saving ? <><span className="button-spinner" /> Saving…</> : department ? 'Save changes' : 'Add department'}</button></div>
  </form>
}

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState([])
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [modal, setModal] = useState(null)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState(null)

  const load = async () => {
    try {
      const data = await fetchDepartmentData()
      setDepartments(data.departments)
      setEmployees(data.employees)
      setError('')
    } catch (requestError) {
      setError(messageFrom(requestError))
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => {
    let active = true
    fetchDepartmentData()
      .then((data) => {
        if (active) {
          setDepartments(data.departments)
          setEmployees(data.employees)
        }
      })
      .catch((requestError) => { if (active) setError(messageFrom(requestError)) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const save = async (values) => {
    setSaving(true)
    setFormError('')
    try {
      if (modal.department) {
        await api.put(`/departments/${modal.department._id}`, values)
        setToast({ type: 'success', message: 'Department updated successfully.' })
      } else {
        await api.post('/departments', values)
        setToast({ type: 'success', message: 'Department added successfully.' })
      }
      setModal(null)
      await load()
    } catch (requestError) {
      setFormError(messageFrom(requestError))
    } finally {
      setSaving(false)
    }
  }

  const deleteDepartment = async () => {
    try {
      await api.delete(`/departments/${modal.department._id}`)
      setToast({ type: 'success', message: 'Department deleted.' })
      setModal(null)
      await load()
    } catch (requestError) {
      setToast({ type: 'error', message: messageFrom(requestError) })
      setModal(null)
    }
  }

  return <>
    <Toast toast={toast} onClose={() => setToast(null)} />
    <section className="panel departments-page-panel">
      <div className="toolbar"><div className="toolbar-copy"><h2>Your departments <span className="count-badge">{departments.length}</span></h2><p>Keep your organization structured and easy to navigate.</p></div><button className="button button-primary" onClick={() => { setFormError(''); setModal({ type: 'form' }) }}><Plus size={17} /> Add department</button></div>
      {loading ? <div className="table-state"><span className="spinner" /> Loading departments…</div>
        : error ? <div className="table-state state-error">{error}<button className="text-link" onClick={load}>Try again</button></div>
          : departments.length ? <div className="department-card-grid">{departments.map((department, index) => {
            const count = employees.filter((employee) => employee.department?._id === department._id).length
            return <article className="department-card" key={department._id}>
              <div className="department-card-top"><div className={`department-card-icon department-color-${index % 4}`}><Building2 size={20} /></div><div className="row-actions">
                <button className="icon-button action-button" aria-label={`Edit ${department.name}`} onClick={() => { setFormError(''); setModal({ type: 'form', department }) }}><Pencil size={15} /></button>
                <button className="icon-button action-button danger-action" aria-label={`Delete ${department.name}`} onClick={() => setModal({ type: 'delete', department, count })}><Trash2 size={15} /></button>
              </div></div>
              <h3>{department.name}</h3><p className="department-description">{department.description || 'No description provided.'}</p>
              <div className="department-card-footer"><span><Users size={15} /> {count} {count === 1 ? 'employee' : 'employees'}</span><span className="department-created">Added {new Date(department.createdAt).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}</span></div>
            </article>
          })}</div> : <div className="empty-state department-empty"><div className="empty-icon"><Building2 size={27} /></div><h3>No departments yet</h3><p>Create your first department to start organizing your team.</p><button className="button button-primary" onClick={() => { setFormError(''); setModal({ type: 'form' }) }}><Plus size={16} /> Add department</button></div>}
    </section>
    <div className="info-note"><Building2 size={17} /><span><strong>Good to know</strong> Departments can only be deleted when they have no employees assigned.</span></div>
    {modal?.type === 'form' && <Modal title={modal.department ? 'Edit department' : 'Add department'} onClose={() => setModal(null)}>
      <DepartmentForm department={modal.department} onSubmit={save} onCancel={() => setModal(null)} saving={saving} error={formError} />
    </Modal>}
    {modal?.type === 'delete' && <Modal title="Delete department" onClose={() => setModal(null)}>
      <div className="confirm-content"><div className="confirm-icon"><Trash2 size={21} /></div><h3>Delete {modal.department.name}?</h3><p>{modal.count ? `This department has ${modal.count} employee${modal.count === 1 ? '' : 's'} assigned. Move them to another department first.` : 'This permanently removes the department. This action cannot be undone.'}</p>
        <div className="form-actions"><button className="button button-quiet" onClick={() => setModal(null)}>{modal.count ? 'Close' : 'Cancel'}</button>{!modal.count && <button className="button button-danger" onClick={deleteDepartment}>Delete department</button>}</div>
      </div>
    </Modal>}
  </>
}
