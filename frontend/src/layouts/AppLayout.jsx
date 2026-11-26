import { useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Building2, ChevronDown, LayoutDashboard, LogOut, Menu, Users, X, UserRound } from 'lucide-react'
import useAuth from '../context/useAuth'

const pageTitles = {
  '/dashboard': ['Overview', 'Here’s what’s happening across your team.'],
  '/employees': ['Employees', 'Manage your people and their information.'],
  '/departments': ['Departments', 'Organize your team by department.'],
  '/profile': ['My profile', 'Your personal employee information.'],
}

export default function AppLayout() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [title, subtitle] = pageTitles[location.pathname] || pageTitles['/dashboard']
  const initials = (user?.name || 'U').split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()
  const closeMenu = () => setDrawerOpen(false)
  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="app-shell">
      {drawerOpen && <button className="drawer-scrim" aria-label="Close navigation" onClick={closeMenu} />}
      <aside className={`sidebar ${drawerOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <span className="brand-mark"><Users size={19} strokeWidth={2.6} /></span>
          <span>staff<span>hub</span></span>
          <button className="icon-button mobile-close" aria-label="Close navigation" onClick={closeMenu}><X size={18} /></button>
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="side-nav">
          <NavLink to="/dashboard" onClick={closeMenu} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <LayoutDashboard size={18} /> <span>Dashboard</span>
          </NavLink>
          {user?.role === 'admin' && <>
            <NavLink to="/employees" onClick={closeMenu} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Users size={18} /> <span>Employees</span>
            </NavLink>
            <NavLink to="/departments" onClick={closeMenu} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Building2 size={18} /> <span>Departments</span>
            </NavLink>
          </>}
          <div className="workspace-label profile-label">ACCOUNT</div>
          <NavLink to="/profile" onClick={closeMenu} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <UserRound size={18} /> <span>My profile</span>
          </NavLink>
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card">
            <span className="help-dot" />
            <div><strong>All systems operational</strong><small>StaffHub is up to date</small></div>
          </div>
          <button className="nav-link signout-link" onClick={handleLogout}><LogOut size={18} /><span>Sign out</span></button>
        </div>
      </aside>

      <div className="main-column">
        <header className="topbar">
          <button className="icon-button mobile-menu" aria-label="Open navigation" onClick={() => setDrawerOpen(true)}><Menu size={21} /></button>
          <div className="breadcrumb"><span>StaffHub</span><span className="breadcrumb-slash">/</span><strong>{title}</strong></div>
          <div className="topbar-actions">
            <span className="today-label">{new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
            <div className="account-wrap">
              <button className="account-trigger" onClick={() => setAccountOpen((open) => !open)} aria-expanded={accountOpen}>
                <span className="avatar">{initials}</span>
                <span className="account-copy"><strong>{user?.name}</strong><small>{user?.role === 'admin' ? 'Administrator' : 'Employee'}</small></span>
                <ChevronDown size={15} />
              </button>
              {accountOpen && <div className="account-menu">
                <button onClick={() => { navigate('/profile'); setAccountOpen(false) }}><UserRound size={16} /> My profile</button>
                <button onClick={handleLogout}><LogOut size={16} /> Sign out</button>
              </div>}
            </div>
          </div>
        </header>
        <main className="page-content">
          <div className="page-heading"><div><h1>{title}</h1><p>{subtitle}</p></div></div>
          <Outlet />
        </main>
        <footer className="app-footer"><span>© {new Date().getFullYear()} StaffHub</span><span>Employee management made simple</span></footer>
      </div>
    </div>
  )
}
