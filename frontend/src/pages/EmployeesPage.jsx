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
  return <form className="flex flex-col gap-[16px] p-[19px_20px_20px] max-[650px]:gap-[13px] max-[650px]:p-[15px]" onSubmit={(event) => {
    event.preventDefault()
    onSubmit(values)
  }}>
    <div className="grid grid-cols-2 gap-[13px_14px] max-[650px]:grid-cols-1">
      <label className="col-span-full flex flex-col gap-[6px] text-[10px] font-semibold text-[#536177] max-[650px]:col-span-1">Full name<input className="min-h-[36px] w-full rounded-[6px] border border-[#e1e6ed] px-[10px] py-[8px] text-[11px] font-[430] text-[#34425a] outline-0 placeholder:text-[#b0b8c4] focus:border-[#87a0e8] focus:shadow-[0_0_0_3px_#5377dd13] max-[650px]:min-h-[38px]" autoFocus required maxLength="120" value={values.fullName} onChange={(event) => set('fullName', event.target.value)} placeholder="e.g. Alex Morgan" /></label>
      <label className="flex flex-col gap-[6px] text-[10px] font-semibold text-[#536177]">Email address<input className="min-h-[36px] w-full rounded-[6px] border border-[#e1e6ed] px-[10px] py-[8px] text-[11px] font-[430] text-[#34425a] outline-0 placeholder:text-[#b0b8c4] focus:border-[#87a0e8] focus:shadow-[0_0_0_3px_#5377dd13] max-[650px]:min-h-[38px]" required type="email" maxLength="254" value={values.email} onChange={(event) => set('email', event.target.value)} placeholder="alex@company.com" /></label>
      <label className="flex flex-col gap-[6px] text-[10px] font-semibold text-[#536177]">Phone number<input className="min-h-[36px] w-full rounded-[6px] border border-[#e1e6ed] px-[10px] py-[8px] text-[11px] font-[430] text-[#34425a] outline-0 placeholder:text-[#b0b8c4] focus:border-[#87a0e8] focus:shadow-[0_0_0_3px_#5377dd13] max-[650px]:min-h-[38px]" required type="tel" maxLength="30" value={values.phone} onChange={(event) => set('phone', event.target.value)} placeholder="+1 555 010 1234" /></label>
      <label className="flex flex-col gap-[6px] text-[10px] font-semibold text-[#536177]">Employee ID<input className="min-h-[36px] w-full rounded-[6px] border border-[#e1e6ed] px-[10px] py-[8px] text-[11px] font-[430] text-[#34425a] outline-0 placeholder:text-[#b0b8c4] focus:border-[#87a0e8] focus:shadow-[0_0_0_3px_#5377dd13] max-[650px]:min-h-[38px]" required maxLength="30" value={values.employeeId} onChange={(event) => set('employeeId', event.target.value)} placeholder="SH-004" /></label>
      <label className="flex flex-col gap-[6px] text-[10px] font-semibold text-[#536177]">Department<select className="min-h-[36px] w-full rounded-[6px] border border-[#e1e6ed] px-[10px] py-[8px] text-[11px] font-[430] text-[#34425a] outline-0 focus:border-[#87a0e8] focus:shadow-[0_0_0_3px_#5377dd13] max-[650px]:min-h-[38px]" required value={values.department} onChange={(event) => set('department', event.target.value)}><option value="">Select department</option>{departments.map((department) => <option value={department._id} key={department._id}>{department.name}</option>)}</select></label>
      <label className="flex flex-col gap-[6px] text-[10px] font-semibold text-[#536177]">Designation<input className="min-h-[36px] w-full rounded-[6px] border border-[#e1e6ed] px-[10px] py-[8px] text-[11px] font-[430] text-[#34425a] outline-0 placeholder:text-[#b0b8c4] focus:border-[#87a0e8] focus:shadow-[0_0_0_3px_#5377dd13] max-[650px]:min-h-[38px]" required maxLength="100" value={values.designation} onChange={(event) => set('designation', event.target.value)} placeholder="e.g. Product Designer" /></label>
      <label className="flex flex-col gap-[6px] text-[10px] font-semibold text-[#536177]">Joining date<input className="min-h-[36px] w-full rounded-[6px] border border-[#e1e6ed] px-[10px] py-[8px] text-[11px] font-[430] text-[#34425a] outline-0 focus:border-[#87a0e8] focus:shadow-[0_0_0_3px_#5377dd13] max-[650px]:min-h-[38px]" required type="date" value={values.joiningDate} onChange={(event) => set('joiningDate', event.target.value)} /></label>
      <label className="flex flex-col gap-[6px] text-[10px] font-semibold text-[#536177]">Employment status<select className="min-h-[36px] w-full rounded-[6px] border border-[#e1e6ed] px-[10px] py-[8px] text-[11px] font-[430] text-[#34425a] outline-0 focus:border-[#87a0e8] focus:shadow-[0_0_0_3px_#5377dd13] max-[650px]:min-h-[38px]" value={values.status} onChange={(event) => set('status', event.target.value)}><option>Active</option><option>Inactive</option></select></label>
      {!employee && <label className="col-span-full flex flex-col gap-[6px] text-[10px] font-semibold text-[#536177] max-[650px]:col-span-1">Initial password <span className="ml-[3px] inline text-[9px] font-normal text-[#9ca6b4]">Minimum 8 characters. Share this securely with the employee.</span><input className="min-h-[36px] w-full rounded-[6px] border border-[#e1e6ed] px-[10px] py-[8px] text-[11px] font-[430] text-[#34425a] outline-0 placeholder:text-[#b0b8c4] focus:border-[#87a0e8] focus:shadow-[0_0_0_3px_#5377dd13] max-[650px]:min-h-[38px]" required minLength="8" type="password" autoComplete="new-password" value={values.initialPassword} onChange={(event) => set('initialPassword', event.target.value)} placeholder="At least 8 characters" /></label>}
    </div>
    {error && <div className="rounded-[6px] border border-[#f3d9d9] bg-[#fff7f7] px-[10px] py-[9px] text-[10px] text-[#bd454d]" role="alert">{error}</div>}
    <div className="flex justify-end gap-[8px] border-t border-[#edf0f5] pt-[14px] max-[650px]:[&_.button]:flex-1"><button type="button" className="inline-flex min-h-[38px] items-center justify-center rounded-[7px] border border-[#e3e8ef] bg-white px-[14px] text-[11px] font-[630] text-[#667287] hover:bg-[#f7f8fb]" onClick={onCancel}>Cancel</button><button className="inline-flex min-h-[38px] items-center justify-center gap-[8px] rounded-[7px] bg-[#4b73df] px-[14px] text-[11px] font-[630] text-white shadow-[0_2px_4px_#3a5fc51f] disabled:cursor-not-allowed disabled:opacity-70" disabled={saving}>{saving ? <><span className="inline-block size-[13px] rounded-full border-2 border-white/[0.4] border-t-white animate-[spin_0.75s_linear_infinite]" /> Saving…</> : employee ? 'Save changes' : 'Add employee'}</button></div>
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
    <section className="overflow-hidden rounded-[10px] border border-[#e8edf3] bg-white shadow-[0_2px_6px_#20334e05]">
      <div className="flex items-center justify-between gap-[16px] p-[18px_20px] max-[650px]:items-start max-[650px]:p-[14px]">
        <div><h2 className="flex items-center gap-[9px] text-[13px] font-[660] text-[#24334b] max-[650px]:gap-[5px] max-[650px]:text-[12px]">All employees <span className="grid min-w-[22px] h-[19px] place-items-center rounded-[12px] bg-[#eff3fb] px-[6px] text-[9px] font-[650] text-[#697b9e]">{employees.length}</span></h2><p className="mt-[5px] text-[10px] text-[#97a1b0] max-[650px]:max-w-[220px] max-[650px]:text-[9px] max-[650px]:leading-[1.5]">A directory of everyone in your organization.</p></div>
        <button className="inline-flex min-h-[38px] items-center justify-center gap-[8px] rounded-[7px] bg-[#4b73df] px-[14px] text-[11px] font-[630] text-white shadow-[0_2px_4px_#3a5fc51f] hover:bg-[#3d65d1] max-[650px]:min-h-[34px] max-[650px]:gap-[5px] max-[650px]:px-[9px] max-[650px]:text-[9px]" onClick={() => openForm()}><Plus size={17} /> Add employee</button>
      </div>
      <div className="flex items-center gap-[9px] border-y border-[#edf0f5] bg-[#fbfcfe] px-[20px] py-[12px] max-[650px]:flex-wrap max-[650px]:gap-[7px] max-[650px]:px-[12px] max-[650px]:py-[10px]">
        <div className="flex h-[34px] max-w-[380px] flex-1 items-center gap-[8px] rounded-[6px] border border-[#e3e8ef] bg-white px-[10px] text-[#9aa5b5] focus-within:border-[#8ba4ec] focus-within:shadow-[0_0_0_3px_#5077df14] max-[650px]:max-w-none max-[650px]:basis-full"><Search size={17} /><input className="min-w-0 w-full border-0 bg-transparent text-[10px] text-[#34425a] outline-0 placeholder:text-[#a6afbb]" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, email or ID…" aria-label="Search employees" />{search && <button className="grid flex-none place-items-center p-[2px] text-[#8a95a5]" onClick={() => setSearch('')} aria-label="Clear search"><X size={15} /></button>}</div>
        <select className="h-[34px] min-w-[132px] rounded-[6px] border border-[#e3e8ef] bg-white px-[9px] pr-[26px] text-[10px] text-[#67748a] outline-0 focus:border-[#8ba4ec] max-[650px]:min-w-0 max-[650px]:flex-1" value={departmentFilter} onChange={(event) => setDepartmentFilter(event.target.value)} aria-label="Filter by department">
          <option value="">All departments</option>{departments.map((department) => <option value={department._id} key={department._id}>{department.name}</option>)}
        </select>
        <select className="h-[34px] min-w-[132px] rounded-[6px] border border-[#e3e8ef] bg-white px-[9px] pr-[26px] text-[10px] text-[#67748a] outline-0 focus:border-[#8ba4ec] max-[650px]:min-w-0 max-[650px]:flex-1" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by employment status">
          <option value="">All statuses</option><option>Active</option><option>Inactive</option>
        </select>
      </div>
      {loading ? <div className="flex min-h-[250px] items-center justify-center gap-[10px] text-[11px] text-[#8793a5]"><span className="inline-block size-[17px] rounded-full border-2 border-[#dce4f1] border-t-[#5277df] animate-[spin_0.75s_linear_infinite]" /> Loading employees…</div>
        : loadError ? <div className="flex min-h-[250px] flex-col items-center justify-center gap-[10px] text-[11px] text-[#be5158]">{loadError}<button className="text-[10px] font-[620] text-[#5378da]" onClick={load}>Try again</button></div>
          : <div className="overflow-x-auto"><table className="w-full min-w-[860px] border-collapse">
            <thead className="bg-white"><tr><th className="h-[39px] px-[13px] pl-[20px] text-left text-[8px] font-[680] tracking-[0.65px] text-[#9aa4b1]">EMPLOYEE</th><th className="h-[39px] px-[13px] text-left text-[8px] font-[680] tracking-[0.65px] text-[#9aa4b1]">EMPLOYEE ID</th><th className="h-[39px] px-[13px] text-left text-[8px] font-[680] tracking-[0.65px] text-[#9aa4b1]">DEPARTMENT</th><th className="h-[39px] px-[13px] text-left text-[8px] font-[680] tracking-[0.65px] text-[#9aa4b1]">DESIGNATION</th><th className="h-[39px] px-[13px] text-left text-[8px] font-[680] tracking-[0.65px] text-[#9aa4b1]">STATUS</th><th className="h-[39px] px-[13px] text-left text-[8px] font-[680] tracking-[0.65px] text-[#9aa4b1]">JOINED</th><th className="h-[39px] px-[13px]"><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>{filtered.map((employee) => <tr key={employee._id}>
              <td className="h-[58px] border-t border-[#f0f2f5] px-[13px] pl-[20px] text-[10px] text-[#657187]"><div className="flex items-center gap-[9px]"><span className="grid size-[31px] flex-none place-items-center rounded-full bg-[#edf1fa] text-[9px] font-bold text-[#62759b]">{initials(employee.fullName)}</span><span className="flex flex-col gap-[4px]"><strong className="text-[10px] font-[630] text-[#39475e]">{employee.fullName}</strong><small className="text-[9px] text-[#9aa4b1]">{employee.email}</small></span></div></td>
              <td className="h-[58px] border-t border-[#f0f2f5] px-[13px] text-[9px] text-[#53617a]"><span className="font-mono">{employee.employeeId}</span></td>
              <td className="h-[58px] border-t border-[#f0f2f5] px-[13px] text-[10px] text-[#657187]">{employee.department?.name || '—'}</td>
              <td className="h-[58px] border-t border-[#f0f2f5] px-[13px] text-[10px] text-[#657187]">{employee.designation}</td>
              <td className="h-[58px] border-t border-[#f0f2f5] px-[13px]"><span className={`inline-flex w-max items-center gap-[5px] rounded-[20px] px-[7px] py-[4px] text-[9px] font-[590] ${employee.status === 'Active' ? 'bg-[#eaf7ef] text-[#32885f]' : 'bg-[#fbf3e7] text-[#ad7c38]'}`}><span className="size-[5px] rounded-full bg-current" />{employee.status}</span></td>
              <td className="h-[58px] border-t border-[#f0f2f5] px-[13px] text-[10px] text-[#657187]">{new Date(employee.joiningDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</td>
              <td className="h-[58px] border-t border-[#f0f2f5] px-[13px]"><div className="flex items-center gap-[2px]">
                <button className="grid size-[28px] place-items-center rounded-[6px] text-[#8995a8] hover:bg-[#f1f4f9] hover:text-[#435675]" aria-label={`View ${employee.fullName}`} onClick={() => setModal({ type: 'detail', employee })}><Eye size={16} /></button>
                <button className="grid size-[28px] place-items-center rounded-[6px] text-[#8995a8] hover:bg-[#f1f4f9] hover:text-[#435675]" aria-label={`Edit ${employee.fullName}`} onClick={() => openForm(employee)}><Pencil size={15} /></button>
                <button className="grid size-[28px] place-items-center rounded-[6px] text-[#8995a8] hover:bg-[#fff0f0] hover:text-[#d34e56]" aria-label={`Delete ${employee.fullName}`} onClick={() => setModal({ type: 'delete', employee })}><Trash2 size={15} /></button>
              </div></td>
            </tr>)}</tbody>
          </table>
            {!filtered.length && <div className="flex min-h-[260px] flex-col items-center px-[15px] py-[38px] text-center text-[#a2adbc]"><Users size={27} /><h3 className="mb-[5px] mt-[11px] text-[13px] font-[650] text-[#39475e]">{employees.length ? 'No matching employees' : 'Your directory is empty'}</h3><p className="m-0 text-[10px] leading-[1.6] text-[#929eaf]">{employees.length ? 'Try adjusting your search or filters.' : 'Add your first employee to start building your directory.'}</p>{!employees.length && <button className="mt-[14px] inline-flex min-h-[38px] items-center justify-center gap-[8px] rounded-[7px] bg-[#4b73df] px-[14px] text-[11px] font-[630] text-white" onClick={() => openForm()}><Plus size={16} /> Add employee</button>}</div>}
          </div>}
      {!loading && !loadError && <div className="flex min-h-[42px] items-center justify-between border-t border-[#edf0f5] px-[20px] text-[9px] text-[#99a3b0] max-[650px]:px-[13px]"><span>Showing <strong className="font-[650] text-[#5f6c81]">{filtered.length}</strong> of <strong className="font-[650] text-[#5f6c81]">{employees.length}</strong> employees</span><span className="flex items-center gap-[5px]"><Building2 size={14} /> {departments.length} departments</span></div>}
    </section>

    {modal?.type === 'form' && <Modal title={modal.employee ? 'Edit employee' : 'Add employee'} onClose={() => setModal(null)} size="modal-large">
      <EmployeeForm employee={modal.employee} departments={departments} onSubmit={saveEmployee} onCancel={() => setModal(null)} saving={saving} error={formError} />
    </Modal>}
    {modal?.type === 'detail' && <Modal title="Employee details" onClose={() => setModal(null)}>
      <div className="p-[17px_20px_18px]">
        <div className="flex items-center gap-[11px] border-b border-[#edf0f5] pb-[16px]"><span className="grid size-[42px] flex-none place-items-center rounded-full bg-[#e8efff] text-[12px] font-bold text-[#4a68af]">{initials(modal.employee.fullName)}</span><div className="flex-1"><h3 className="mb-[4px] text-[12px] font-[650] text-[#35435a]">{modal.employee.fullName}</h3><p className="m-0 text-[10px] text-[#919cac]">{modal.employee.designation}</p></div><span className={`inline-flex w-max items-center rounded-[20px] px-[7px] py-[4px] text-[9px] ${modal.employee.status === 'Active' ? 'bg-[#eaf7ef] text-[#32885f]' : 'bg-[#fbf3e7] text-[#ad7c38]'}`}>{modal.employee.status}</span></div>
        <div className="grid grid-cols-2 gap-[17px_12px] py-[18px]">
          <div className="flex flex-col gap-[7px]"><span className="text-[10px] text-[#929dad]">Employee ID</span><strong className="text-[11px] font-[570] text-[#34425a]">{modal.employee.employeeId}</strong></div><div className="flex flex-col gap-[7px]"><span className="text-[10px] text-[#929dad]">Email</span><strong className="text-[11px] font-[570] text-[#34425a]">{modal.employee.email}</strong></div>
          <div className="flex flex-col gap-[7px]"><span className="text-[10px] text-[#929dad]">Phone number</span><strong className="text-[11px] font-[570] text-[#34425a]">{modal.employee.phone}</strong></div><div className="flex flex-col gap-[7px]"><span className="text-[10px] text-[#929dad]">Department</span><strong className="text-[11px] font-[570] text-[#34425a]">{modal.employee.department?.name || '—'}</strong></div>
          <div className="flex flex-col gap-[7px]"><span className="text-[10px] text-[#929dad]">Joining date</span><strong className="text-[11px] font-[570] text-[#34425a]">{new Date(modal.employee.joiningDate).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</strong></div><div className="flex flex-col gap-[7px]"><span className="text-[10px] text-[#929dad]">Designation</span><strong className="text-[11px] font-[570] text-[#34425a]">{modal.employee.designation}</strong></div>
        </div>
        <div className="mt-0 flex justify-end gap-[8px] border-t border-[#edf0f5] pt-[14px] max-[650px]:[&_.button]:flex-1"><button className="inline-flex min-h-[38px] items-center justify-center rounded-[7px] border border-[#e3e8ef] bg-white px-[14px] text-[11px] font-[630] text-[#667287]" onClick={() => setModal(null)}>Close</button><button className="inline-flex min-h-[38px] items-center justify-center gap-[8px] rounded-[7px] bg-[#4b73df] px-[14px] text-[11px] font-[630] text-white" onClick={() => openForm(modal.employee)}><Pencil size={15} /> Edit employee</button></div>
      </div>
    </Modal>}
    {modal?.type === 'delete' && <Modal title="Delete employee" onClose={() => setModal(null)}>
      <div className="p-[22px_22px_18px] text-center"><div className="mx-auto mb-[12px] grid size-[43px] place-items-center rounded-[12px] bg-[#fff0f0] text-[#d14d57]"><Trash2 size={21} /></div><h3 className="m-0 text-[14px] font-[670] text-[#303d53]">Remove {modal.employee.fullName}?</h3><p className="mx-auto mb-[19px] mt-[8px] max-w-[330px] text-[10px] leading-[1.6] text-[#8995a5]">This permanently deletes their employee record and login account. This action cannot be undone.</p>
        <div className="flex justify-center gap-[8px] border-t border-[#edf0f5] pt-[14px]"><button className="inline-flex min-h-[38px] items-center justify-center rounded-[7px] border border-[#e3e8ef] bg-white px-[14px] text-[11px] font-[630] text-[#667287]" onClick={() => setModal(null)}>Cancel</button><button className="inline-flex min-h-[38px] items-center justify-center rounded-[7px] bg-[#d95058] px-[14px] text-[11px] font-[630] text-white hover:bg-[#c43e49]" onClick={deleteEmployee}>Delete employee</button></div>
      </div>
    </Modal>}
  </>
}
