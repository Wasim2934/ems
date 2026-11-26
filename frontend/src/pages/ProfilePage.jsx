import { useEffect, useState } from 'react'
import { ArrowUpRight, BadgeCheck, Building2, CalendarDays, Mail, Phone, UserRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import useAuth from '../context/useAuth'

const initials = (name = '') => name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()

export default function ProfilePage() {
  const { user } = useAuth()
  const [employee, setEmployee] = useState(user?.employee || null)
  const [loading, setLoading] = useState(Boolean(user?.employee?._id))
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user?.employee?._id) return
    api.get(`/employees/${user.employee._id}`)
      .then(({ data }) => setEmployee(data.data))
      .catch((requestError) => setError(requestError.response?.data?.message || 'Could not load your profile.'))
      .finally(() => setLoading(false))
  }, [user])

  if (loading) return <div className="flex min-h-[220px] items-center justify-center gap-[10px] text-[11px] text-[#8793a5]"><span className="inline-block size-[17px] rounded-full border-2 border-[#dce4f1] border-t-[#5277df] animate-[spin_0.75s_linear_infinite]" /> Loading profile…</div>
  if (error) return <div className="rounded-[8px] border border-[#f0d8d9] bg-[#fff7f7] px-[15px] py-[13px] text-[11px] text-[#b84c54]">{error}</div>

  return <div className="flex flex-col gap-[15px]">
    <section className="flex items-center gap-[17px] rounded-[10px] border border-[#e8edf3] bg-white p-[23px_24px] shadow-[0_2px_6px_#20334e05] max-[650px]:gap-[12px] max-[650px]:p-[17px_14px]">
      <div className="grid size-[61px] flex-none place-items-center rounded-full border-[4px] border-[#f2f5fb] bg-[#e7edfc] text-[17px] font-bold text-[#5070c0] max-[650px]:size-[49px] max-[650px]:text-[14px]">{initials(user?.name)}</div>
      <div className="flex-1"><span className="text-[9px] font-[720] tracking-[1.2px] text-[#92a0b3]">{user?.role === 'admin' ? 'ADMINISTRATOR ACCOUNT' : 'EMPLOYEE PROFILE'}</span><h2 className="mb-[4px] mt-[5px] text-[18px] font-[680] text-[#263650] max-[650px]:text-[15px]">{employee?.fullName || user?.name}</h2><p className="m-0 text-[11px] text-[#8b97a8] max-[650px]:text-[10px]">{employee?.designation || (user?.role === 'admin' ? 'StaffHub Administrator' : 'Team member')}</p></div>
      <span className={`inline-flex items-center gap-[5px] rounded-[20px] px-[9px] py-[6px] text-[9px] font-[610] max-[650px]:gap-[3px] max-[650px]:px-[6px] ${user?.role === 'admin' ? 'bg-[#edf2ff] text-[#5674c7]' : 'bg-[#eaf7ef] text-[#33845f]'}`}><BadgeCheck size={15} /> {user?.role === 'admin' ? 'Administrator' : 'Employee'}</span>
    </section>
    <section className="rounded-[10px] border border-[#e8edf3] bg-white p-[20px_22px] shadow-[0_2px_6px_#20334e05] max-[650px]:p-[16px_14px]">
      <div className="flex items-center justify-between"><div><h2 className="m-0 text-[13px] font-[660] text-[#24334b]">Personal information</h2><p className="mt-[5px] text-[10px] text-[#9aa4b2]">Contact details and employment information</p></div></div>
      {employee ? <div className="mt-[12px] grid grid-cols-2 gap-x-[40px] max-[650px]:grid-cols-1">
        <div className="flex min-h-[71px] items-center gap-[11px] border-t border-[#f0f2f5] max-[650px]:min-h-[63px]"><span className="grid size-[34px] flex-none place-items-center rounded-[8px] bg-[#f0f3f9] text-[#758bb9]"><Mail size={17} /></span><div className="flex min-w-0 flex-col gap-[5px]"><small className="text-[9px] text-[#98a2b0]">Email address</small><strong className="break-all text-[10px] font-[620] text-[#3a4860]">{employee.email}</strong></div></div>
        <div className="flex min-h-[71px] items-center gap-[11px] border-t border-[#f0f2f5] max-[650px]:min-h-[63px]"><span className="grid size-[34px] flex-none place-items-center rounded-[8px] bg-[#f0f3f9] text-[#758bb9]"><Phone size={17} /></span><div className="flex min-w-0 flex-col gap-[5px]"><small className="text-[9px] text-[#98a2b0]">Phone number</small><strong className="break-all text-[10px] font-[620] text-[#3a4860]">{employee.phone}</strong></div></div>
        <div className="flex min-h-[71px] items-center gap-[11px] border-t border-[#f0f2f5] max-[650px]:min-h-[63px]"><span className="grid size-[34px] flex-none place-items-center rounded-[8px] bg-[#f0f3f9] text-[#758bb9]"><Building2 size={17} /></span><div className="flex min-w-0 flex-col gap-[5px]"><small className="text-[9px] text-[#98a2b0]">Department</small><strong className="break-all text-[10px] font-[620] text-[#3a4860]">{employee.department?.name || '—'}</strong></div></div>
        <div className="flex min-h-[71px] items-center gap-[11px] border-t border-[#f0f2f5] max-[650px]:min-h-[63px]"><span className="grid size-[34px] flex-none place-items-center rounded-[8px] bg-[#f0f3f9] text-[#758bb9]"><UserRound size={17} /></span><div className="flex min-w-0 flex-col gap-[5px]"><small className="text-[9px] text-[#98a2b0]">Employee ID</small><strong className="break-all text-[10px] font-[620] text-[#3a4860]">{employee.employeeId}</strong></div></div>
        <div className="flex min-h-[71px] items-center gap-[11px] border-t border-[#f0f2f5] max-[650px]:min-h-[63px]"><span className="grid size-[34px] flex-none place-items-center rounded-[8px] bg-[#f0f3f9] text-[#758bb9]"><CalendarDays size={17} /></span><div className="flex min-w-0 flex-col gap-[5px]"><small className="text-[9px] text-[#98a2b0]">Joining date</small><strong className="break-all text-[10px] font-[620] text-[#3a4860]">{new Date(employee.joiningDate).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</strong></div></div>
        <div className="flex min-h-[71px] items-center gap-[11px] border-t border-[#f0f2f5] max-[650px]:min-h-[63px]"><span className="grid size-[34px] flex-none place-items-center rounded-[8px] bg-[#f0f3f9] text-[#758bb9]"><BadgeCheck size={17} /></span><div className="flex min-w-0 flex-col gap-[5px]"><small className="text-[9px] text-[#98a2b0]">Employment status</small><strong><span className={`inline-flex w-max items-center gap-[5px] rounded-[20px] px-[7px] py-[4px] text-[9px] font-[590] ${employee.status === 'Active' ? 'bg-[#eaf7ef] text-[#32885f]' : 'bg-[#fbf3e7] text-[#ad7c38]'}`}>{employee.status}</span></strong></div></div>
      </div> : <div className="mt-[18px] flex items-center gap-[12px] rounded-[8px] bg-[#f8faff] p-[15px]"><span className="grid size-[34px] flex-none place-items-center rounded-[8px] bg-[#f0f3f9] text-[#758bb9]"><Mail size={17} /></span><div><strong className="text-[11px] text-[#39475e]">{user?.email}</strong><p className="mt-[4px] text-[10px] text-[#929cad]">Your administrator account doesn’t have an employee record.</p></div></div>}
    </section>
    {user?.role === 'admin' && <Link className="flex items-center justify-between rounded-[9px] border border-[#e8edf3] bg-white px-[16px] py-[14px] text-[11px] font-semibold text-[#5e75b2]" to="/employees"><span className="flex items-center gap-[9px]"><UsersIcon /> Manage employees</span><ArrowUpRight size={17} /></Link>}
  </div>
}

function UsersIcon() {
  return <UserRound size={17} />
}
