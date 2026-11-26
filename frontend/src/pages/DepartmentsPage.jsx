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
  return <form className="flex flex-col gap-[16px] p-[19px_20px_20px] max-[650px]:gap-[13px] max-[650px]:p-[15px]" onSubmit={(event) => {
    event.preventDefault()
    onSubmit({ name, description })
  }}>
    <label className="flex flex-col gap-[6px] text-[10px] font-semibold text-[#536177]">Department name<input className="min-h-[36px] w-full rounded-[6px] border border-[#e1e6ed] px-[10px] py-[8px] text-[11px] text-[#34425a] outline-0 placeholder:text-[#b0b8c4] focus:border-[#87a0e8] focus:shadow-[0_0_0_3px_#5377dd13] max-[650px]:min-h-[38px]" autoFocus required maxLength="80" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Customer Success" /></label>
    <label className="flex flex-col gap-[6px] text-[10px] font-semibold text-[#536177]">Description <span className="ml-[3px] inline text-[9px] font-normal text-[#9ca6b4]">Optional</span><textarea className="min-h-[76px] w-full resize-y rounded-[6px] border border-[#e1e6ed] px-[10px] py-[8px] text-[11px] text-[#34425a] outline-0 placeholder:text-[#b0b8c4] focus:border-[#87a0e8] focus:shadow-[0_0_0_3px_#5377dd13]" rows="3" maxLength="300" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="A short description of this department" /></label>
    {error && <div className="rounded-[6px] border border-[#f3d9d9] bg-[#fff7f7] px-[10px] py-[9px] text-[10px] text-[#bd454d]" role="alert">{error}</div>}
    <div className="flex justify-end gap-[8px] border-t border-[#edf0f5] pt-[14px] max-[650px]:[&_.button]:flex-1"><button type="button" className="inline-flex min-h-[38px] items-center justify-center rounded-[7px] border border-[#e3e8ef] bg-white px-[14px] text-[11px] font-[630] text-[#667287]" onClick={onCancel}>Cancel</button><button className="inline-flex min-h-[38px] items-center justify-center gap-[8px] rounded-[7px] bg-[#4b73df] px-[14px] text-[11px] font-[630] text-white disabled:cursor-not-allowed disabled:opacity-70" disabled={saving}>{saving ? <><span className="inline-block size-[13px] rounded-full border-2 border-white/[0.4] border-t-white animate-[spin_0.75s_linear_infinite]" /> Saving…</> : department ? 'Save changes' : 'Add department'}</button></div>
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
    <section className="overflow-hidden rounded-[10px] border border-[#e8edf3] bg-white p-0 shadow-[0_2px_6px_#20334e05]">
      <div className="flex items-center justify-between gap-[16px] p-[18px_20px] max-[650px]:items-start max-[650px]:p-[14px]"><div><h2 className="flex items-center gap-[9px] text-[13px] font-[660] text-[#24334b] max-[650px]:gap-[5px] max-[650px]:text-[12px]">Your departments <span className="grid min-w-[22px] h-[19px] place-items-center rounded-[12px] bg-[#eff3fb] px-[6px] text-[9px] font-[650] text-[#697b9e]">{departments.length}</span></h2><p className="mt-[5px] text-[10px] text-[#97a1b0] max-[650px]:max-w-[220px] max-[650px]:text-[9px] max-[650px]:leading-[1.5]">Keep your organization structured and easy to navigate.</p></div><button className="inline-flex min-h-[38px] items-center justify-center gap-[8px] rounded-[7px] bg-[#4b73df] px-[14px] text-[11px] font-[630] text-white shadow-[0_2px_4px_#3a5fc51f] hover:bg-[#3d65d1] max-[650px]:min-h-[34px] max-[650px]:gap-[5px] max-[650px]:px-[9px] max-[650px]:text-[9px]" onClick={() => { setFormError(''); setModal({ type: 'form' }) }}><Plus size={17} /> Add department</button></div>
      {loading ? <div className="flex min-h-[250px] items-center justify-center gap-[10px] text-[11px] text-[#8793a5]"><span className="inline-block size-[17px] rounded-full border-2 border-[#dce4f1] border-t-[#5277df] animate-[spin_0.75s_linear_infinite]" /> Loading departments…</div>
        : error ? <div className="flex min-h-[250px] flex-col items-center justify-center gap-[10px] text-[11px] text-[#be5158]">{error}<button className="text-[10px] font-[620] text-[#5378da]" onClick={load}>Try again</button></div>
          : departments.length ? <div className="grid grid-cols-3 gap-[13px] border-t border-[#edf0f5] p-[19px_20px_21px] max-[900px]:grid-cols-2 max-[650px]:grid-cols-1 max-[650px]:p-[13px]">{departments.map((department, index) => {
            const count = employees.filter((employee) => employee.department?._id === department._id).length
            return <article className="min-h-[160px] rounded-[9px] border border-[#e9edf3] bg-white p-[15px] transition hover:border-[#d9e2f5] hover:shadow-[0_5px_18px_#2538580b] max-[650px]:min-h-[145px]" key={department._id}>
              <div className="flex items-center justify-between"><div className={`grid size-[36px] place-items-center rounded-[9px] ${index % 4 === 0 ? 'bg-[#edf2ff] text-[#5374da]' : index % 4 === 1 ? 'bg-[#eaf7f1] text-[#309872]' : index % 4 === 2 ? 'bg-[#fff5e8] text-[#bd873c]' : 'bg-[#f3edfb] text-[#895fc4]'}`}><Building2 size={20} /></div><div className="flex items-center gap-[2px]">
                <button className="grid size-[28px] place-items-center rounded-[6px] text-[#8995a8] hover:bg-[#f1f4f9]" aria-label={`Edit ${department.name}`} onClick={() => { setFormError(''); setModal({ type: 'form', department }) }}><Pencil size={15} /></button>
                <button className="grid size-[28px] place-items-center rounded-[6px] text-[#8995a8] hover:bg-[#fff0f0] hover:text-[#d34e56]" aria-label={`Delete ${department.name}`} onClick={() => setModal({ type: 'delete', department, count })}><Trash2 size={15} /></button>
              </div></div>
              <h3 className="mb-[4px] mt-[13px] text-[12px] font-[650] text-[#334159]">{department.name}</h3><p className="min-h-[15px] truncate text-[9px] text-[#909bac]">{department.description || 'No description provided.'}</p>
              <div className="mt-[17px] flex items-center justify-between gap-[6px] border-t border-[#f0f2f5] pt-[11px] text-[9px] text-[#8995a7]"><span className="flex items-center gap-[5px]"><Users size={15} /> {count} {count === 1 ? 'employee' : 'employees'}</span><span className="text-[#a1aab7]">Added {new Date(department.createdAt).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}</span></div>
            </article>
          })}</div> : <div className="flex min-h-[330px] flex-col items-center px-[15px] py-[38px] text-center"><div className="grid size-[49px] place-items-center rounded-[14px] bg-[#edf2ff] text-[#6684d9]"><Building2 size={27} /></div><h3 className="mb-[5px] mt-[11px] text-[13px] font-[650] text-[#39475e]">No departments yet</h3><p className="m-0 text-[10px] leading-[1.6] text-[#929eaf]">Create your first department to start organizing your team.</p><button className="mt-[17px] inline-flex min-h-[38px] items-center justify-center gap-[8px] rounded-[7px] bg-[#4b73df] px-[14px] text-[11px] font-[630] text-white" onClick={() => { setFormError(''); setModal({ type: 'form' }) }}><Plus size={16} /> Add department</button></div>}
    </section>
    {modal?.type === 'form' && <Modal title={modal.department ? 'Edit department' : 'Add department'} onClose={() => setModal(null)}>
      <DepartmentForm department={modal.department} onSubmit={save} onCancel={() => setModal(null)} saving={saving} error={formError} />
    </Modal>}
    {modal?.type === 'delete' && <Modal title="Delete department" onClose={() => setModal(null)}>
      <div className="p-[22px_22px_18px] text-center"><div className="mx-auto mb-[12px] grid size-[43px] place-items-center rounded-[12px] bg-[#fff0f0] text-[#d14d57]"><Trash2 size={21} /></div><h3 className="m-0 text-[14px] font-[670] text-[#303d53]">Delete {modal.department.name}?</h3><p className="mx-auto mb-[19px] mt-[8px] max-w-[330px] text-[10px] leading-[1.6] text-[#8995a5]">{modal.count ? `This department has ${modal.count} employee${modal.count === 1 ? '' : 's'} assigned. Move them to another department first.` : 'This permanently removes the department. This action cannot be undone.'}</p>
        <div className="flex justify-center gap-[8px] border-t border-[#edf0f5] pt-[14px]"><button className="inline-flex min-h-[38px] items-center justify-center rounded-[7px] border border-[#e3e8ef] bg-white px-[14px] text-[11px] font-[630] text-[#667287]" onClick={() => setModal(null)}>{modal.count ? 'Close' : 'Cancel'}</button>{!modal.count && <button className="inline-flex min-h-[38px] items-center justify-center rounded-[7px] bg-[#d95058] px-[14px] text-[11px] font-[630] text-white hover:bg-[#c43e49]" onClick={deleteDepartment}>Delete department</button>}</div>
      </div>
    </Modal>}
  </>
}
