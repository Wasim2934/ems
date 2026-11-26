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

  if (loading) return <div className="page-loading"><span className="spinner" /> Loading profile…</div>
  if (error) return <div className="alert alert-error">{error}</div>

  return <div className="profile-page">
    <section className="profile-hero panel">
      <div className="profile-avatar">{initials(user?.name)}</div>
      <div className="profile-hero-copy"><span className="eyebrow">{user?.role === 'admin' ? 'ADMINISTRATOR ACCOUNT' : 'EMPLOYEE PROFILE'}</span><h2>{employee?.fullName || user?.name}</h2><p>{employee?.designation || (user?.role === 'admin' ? 'StaffHub Administrator' : 'Team member')}</p></div>
      <span className={`role-chip ${user?.role === 'admin' ? 'role-admin' : ''}`}><BadgeCheck size={15} /> {user?.role === 'admin' ? 'Administrator' : 'Employee'}</span>
    </section>
    <section className="panel profile-details-panel">
      <div className="panel-heading"><div><h2>Personal information</h2><p>Contact details and employment information</p></div></div>
      {employee ? <div className="profile-details-grid">
        <div className="profile-detail"><span className="profile-detail-icon"><Mail size={17} /></span><div><small>Email address</small><strong>{employee.email}</strong></div></div>
        <div className="profile-detail"><span className="profile-detail-icon"><Phone size={17} /></span><div><small>Phone number</small><strong>{employee.phone}</strong></div></div>
        <div className="profile-detail"><span className="profile-detail-icon"><Building2 size={17} /></span><div><small>Department</small><strong>{employee.department?.name || '—'}</strong></div></div>
        <div className="profile-detail"><span className="profile-detail-icon"><UserRound size={17} /></span><div><small>Employee ID</small><strong>{employee.employeeId}</strong></div></div>
        <div className="profile-detail"><span className="profile-detail-icon"><CalendarDays size={17} /></span><div><small>Joining date</small><strong>{new Date(employee.joiningDate).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</strong></div></div>
        <div className="profile-detail"><span className="profile-detail-icon"><BadgeCheck size={17} /></span><div><small>Employment status</small><strong><span className={`status-pill ${employee.status === 'Active' ? 'status-active' : 'status-inactive'}`}>{employee.status}</span></strong></div></div>
      </div> : <div className="profile-admin-note"><span className="profile-detail-icon"><Mail size={17} /></span><div><strong>{user?.email}</strong><p>Your administrator account doesn’t have an employee record.</p></div></div>}
    </section>
    {user?.role === 'admin' && <Link className="profile-shortcut" to="/employees"><span><UsersIcon /> Manage employees</span><ArrowUpRight size={17} /></Link>}
  </div>
}

function UsersIcon() {
  return <UserRound size={17} />
}
