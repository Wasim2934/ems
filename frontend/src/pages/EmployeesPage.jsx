import { useEffect, useMemo, useState } from 'react'
import { Building2, Eye, Pencil, Plus, Search, Trash2, Users, X } from 'lucide-react'
import api from '../services/api'
import Modal from '../components/Modal'
import Toast from '../components/Toast'

const blankEmployee = {
  fullName: '', email: '', phone: '', employeeId: '', department: '',
  designation: '', joiningDate: '', status: 'Active', initialPassword: '',
}
const messageFrom = (error) => error.response?.data?.message || 'Something went wrong. Please try again.'
const initials = (name = '') => name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()
const dateValue = (date) => date ? new Date(date).toISOString().slice(0, 10) : ''

async function fetchEmployeeDirectory() {
  const [employeeResponse, departmentResponse] = await Promise.all([api.get('/employees'), api.get('/departments')])
  return { employees: employeeResponse.data.data, departments: departmentResponse.data.data }
}

function EmployeeForm({ employee, departments, onSubmit, onCancel, saving, error }) {
  const [values, setValues] = useState(employee ? {
    ...blankEmployee,
    ...employee,
    department: employee.department?._id || employee.department || '',
    joiningDate: dateValue(employee.joiningDate),
  } : blankEmployee)

  const set = (key, value) => setValues((current) => ({ ...current, [key]: value }))
  return <form className="entity-form" onSubmit={(event) => {
    event.preventDefault()
    onSubmit(values)
  }}>
    <div className="form-grid">
      <label className="field-wide">Full name<input autoFocus required maxLength="120" value={values.fullName} onChange={(event) => set('fullName', event.target.value)} placeholder="e.g. Alex Morgan" /></label>
      <label>Email address<input required type="email" maxLength="254" value={values.email} onChange={(event) => set('email', event.target.value)} placeholder="alex@company.com" /></label>
      <label>Phone number<input required type="tel" maxLength="30" value={values.phone} onChange={(event) => set('phone', event.target.value)} placeholder="+1 555 010 1234" /></label>
      <label>Employee ID<input required maxLength="30" value={values.employeeId} onChange={(event) => set('employeeId', event.target.value)} placeholder="SH-004" /></label>
      <label>Department<select required value={values.department} onChange={(event) => set('department', event.target.value)}><option value="">Select department</option>{departments.map((department) => <option value={department._id} key={department._id}>{department.name}</option>)}</select></label>
      <label>Designation<input required maxLength="100" value={values.designation} onChange={(event) => set('designation', event.target.value)} placeholder="e.g. Product Designer" /></label>
      <label>Joining date<input required type="date" value={values.joiningDate} onChange={(event) => set('joiningDate', event.target.value)} /></label>
      <label>Employment status<select value={values.status} onChange={(event) => set('status', event.target.value)}><option>Active</option><option>Inactive</option></select></label>
      {!employee && <label className="field-wide">Initial password <span className="field-hint">Minimum 8 characters. Share this securely with the employee.</span><input required minLength="8" type="password" autoComplete="new-password" value={values.initialPassword} onChange={(event) => set('initialPassword', event.target.value)} placeholder="At least 8 characters" /></label>}
    </div>
    {error && <div className="form-error" role="alert">{error}</div>}
    <div className="form-actions"><button type="button" className="button button-quiet" onClick={onCancel}>Cancel</button><button className="button button-primary" disabled={saving}>{saving ? <><span className="button-spinner" /> Saving…</> : employee ? 'Save changes' : 'Add employee'}</button></div>
  </form>
}

export default function EmployeesPage() {
  const [employees, setEmployees] = useState([])
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [search, setSearch] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [modal, setModal] = useState(null)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [toast, setToast] = useState(null)

  const load = async () => {
    try {
      const directory = await fetchEmployeeDirectory()
      setEmployees(directory.employees)
      setDepartments(directory.departments)
      setLoadError('')
    } catch (error) {
      setLoadError(messageFrom(error))
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => {
    let active = true
    fetchEmployeeDirectory()
      .then((directory) => {
        if (active) {
          setEmployees(directory.employees)
          setDepartments(directory.departments)
        }
      })
      .catch((error) => { if (active) setLoadError(messageFrom(error)) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const filtered = useMemo(() => employees.filter((employee) => {
    const text = search.trim().toLowerCase()
    const matchesText = !text || [employee.fullName, employee.email, employee.employeeId].some((value) => value?.toLowerCase().includes(text))
    return matchesText && (!departmentFilter || employee.department?._id === departmentFilter) && (!statusFilter || employee.status === statusFilter)
  }), [employees, search, departmentFilter, statusFilter])

  const openForm = (employee = null) => {
    setFormError('')
    setModal({ type: 'form', employee })
  }
  const saveEmployee = async (values) => {
    setSaving(true)
    setFormError('')
    try {
      if (modal.employee) {
        const update = { ...values }
        delete update.initialPassword
        await api.put(`/employees/${modal.employee._id}`, update)
        setToast({ type: 'success', message: 'Employee details updated.' })
      } else {
        await api.post('/employees', values)
        setToast({ type: 'success', message: 'Employee added successfully.' })
      }
      setModal(null)
      await load()
    } catch (error) {
      setFormError(messageFrom(error))
    } finally {
      setSaving(false)
    }
  }
  const deleteEmployee = async () => {
    try {
      await api.delete(`/employees/${modal.employee._id}`)
      setModal(null)
      setToast({ type: 'success', message: 'Employee and their login account deleted.' })
      await load()
    } catch (error) {
      setToast({ type: 'error', message: messageFrom(error) })
      setModal(null)
    }
  }

  return <>
    <Toast toast={toast} onClose={() => setToast(null)} />
    <section className="panel data-panel">
      <div className="toolbar">
        <div className="toolbar-copy"><h2>All employees <span className="count-badge">{employees.length}</span></h2><p>A directory of everyone in your organization.</p></div>
        <button className="button button-primary" onClick={() => openForm()}><Plus size={17} /> Add employee</button>
      </div>
      <div className="filter-toolbar">
        <div className="search-box"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, email or ID…" aria-label="Search employees" />{search && <button className="search-clear" onClick={() => setSearch('')} aria-label="Clear search"><X size={15} /></button>}</div>
        <select className="filter-select" value={departmentFilter} onChange={(event) => setDepartmentFilter(event.target.value)} aria-label="Filter by department">
          <option value="">All departments</option>{departments.map((department) => <option value={department._id} key={department._id}>{department.name}</option>)}
        </select>
        <select className="filter-select" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by employment status">
          <option value="">All statuses</option><option>Active</option><option>Inactive</option>
        </select>
      </div>
      {loading ? <div className="table-state"><span className="spinner" /> Loading employees…</div>
        : loadError ? <div className="table-state state-error">{loadError}<button className="text-link" onClick={load}>Try again</button></div>
          : <div className="table-scroll"><table className="data-table">
            <thead><tr><th>EMPLOYEE</th><th>EMPLOYEE ID</th><th>DEPARTMENT</th><th>DESIGNATION</th><th>STATUS</th><th>JOINED</th><th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>{filtered.map((employee) => <tr key={employee._id}>
              <td><div className="employee-cell"><span className="avatar table-avatar">{initials(employee.fullName)}</span><span className="employee-cell-copy"><strong>{employee.fullName}</strong><small>{employee.email}</small></span></div></td>
              <td><span className="mono-id">{employee.employeeId}</span></td>
              <td>{employee.department?.name || '—'}</td>
              <td>{employee.designation}</td>
              <td><span className={`status-pill ${employee.status === 'Active' ? 'status-active' : 'status-inactive'}`}><span />{employee.status}</span></td>
              <td>{new Date(employee.joiningDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</td>
              <td><div className="row-actions">
                <button className="icon-button action-button" aria-label={`View ${employee.fullName}`} onClick={() => setModal({ type: 'detail', employee })}><Eye size={16} /></button>
                <button className="icon-button action-button" aria-label={`Edit ${employee.fullName}`} onClick={() => openForm(employee)}><Pencil size={15} /></button>
                <button className="icon-button action-button danger-action" aria-label={`Delete ${employee.fullName}`} onClick={() => setModal({ type: 'delete', employee })}><Trash2 size={15} /></button>
              </div></td>
            </tr>)}</tbody>
          </table>
            {!filtered.length && <div className="empty-state table-empty"><Users size={27} /><h3>{employees.length ? 'No matching employees' : 'Your directory is empty'}</h3><p>{employees.length ? 'Try adjusting your search or filters.' : 'Add your first employee to start building your directory.'}</p>{!employees.length && <button className="button button-primary" onClick={() => openForm()}><Plus size={16} /> Add employee</button>}</div>}
          </div>}
      {!loading && !loadError && <div className="table-footer"><span>Showing <strong>{filtered.length}</strong> of <strong>{employees.length}</strong> employees</span><span><Building2 size={14} /> {departments.length} departments</span></div>}
    </section>

    {modal?.type === 'form' && <Modal title={modal.employee ? 'Edit employee' : 'Add employee'} onClose={() => setModal(null)} size="modal-large">
      <EmployeeForm employee={modal.employee} departments={departments} onSubmit={saveEmployee} onCancel={() => setModal(null)} saving={saving} error={formError} />
    </Modal>}
    {modal?.type === 'detail' && <Modal title="Employee details" onClose={() => setModal(null)}>
      <div className="detail-content">
        <div className="detail-identity"><span className="avatar detail-avatar">{initials(modal.employee.fullName)}</span><div><h3>{modal.employee.fullName}</h3><p>{modal.employee.designation}</p></div><span className={`status-pill ${modal.employee.status === 'Active' ? 'status-active' : 'status-inactive'}`}>{modal.employee.status}</span></div>
        <div className="detail-grid">
          <div><span>Employee ID</span><strong>{modal.employee.employeeId}</strong></div><div><span>Email</span><strong>{modal.employee.email}</strong></div>
          <div><span>Phone number</span><strong>{modal.employee.phone}</strong></div><div><span>Department</span><strong>{modal.employee.department?.name || '—'}</strong></div>
          <div><span>Joining date</span><strong>{new Date(modal.employee.joiningDate).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</strong></div><div><span>Designation</span><strong>{modal.employee.designation}</strong></div>
        </div>
        <div className="form-actions"><button className="button button-quiet" onClick={() => setModal(null)}>Close</button><button className="button button-primary" onClick={() => openForm(modal.employee)}><Pencil size={15} /> Edit employee</button></div>
      </div>
    </Modal>}
    {modal?.type === 'delete' && <Modal title="Delete employee" onClose={() => setModal(null)}>
      <div className="confirm-content"><div className="confirm-icon"><Trash2 size={21} /></div><h3>Remove {modal.employee.fullName}?</h3><p>This permanently deletes their employee record and login account. This action cannot be undone.</p>
        <div className="form-actions"><button className="button button-quiet" onClick={() => setModal(null)}>Cancel</button><button className="button button-danger" onClick={deleteEmployee}>Delete employee</button></div>
      </div>
    </Modal>}
  </>
}
