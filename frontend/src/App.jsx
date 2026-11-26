import { useState } from 'react'
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { ArrowRight, Eye, EyeOff, ShieldCheck, Users } from 'lucide-react'
import { AuthProvider } from './context/AuthContext'
import useAuth from './context/useAuth'
import AppLayout from './layouts/AppLayout'
import DashboardPage from './pages/DashboardPage'
import EmployeesPage from './pages/EmployeesPage'
import DepartmentsPage from './pages/DepartmentsPage'
import ProfilePage from './pages/ProfilePage'

function ProtectedRoute({ adminOnly = false }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="screen-loading"><span className="spinner" /><span>Loading your workspace…</span></div>
  if (!user) return <Navigate to="/login" replace />
  if (adminOnly && user.role !== 'admin') return <Navigate to="/dashboard" replace />
  return <Outlet />
}

function LoginPage() {
  const { user, loading, login } = useAuth()
  const [credentials, setCredentials] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  if (loading) return <div className="screen-loading"><span className="spinner" /></div>
  if (user) return <Navigate to="/dashboard" replace />

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(credentials.email.trim()) || !credentials.password) {
      setError('Enter a valid email address and password.')
      return
    }
    setBusy(true)
    try {
      await login({ email: credentials.email.trim(), password: credentials.password })
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to sign in. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-brand">
        <span className="brand-mark"><Users size={20} strokeWidth={2.6} /></span>
        <span>staff<span>hub</span></span>
      </div>
      <div className="login-layout">
        <section className="login-promo">
          <div className="promo-kicker"><span /> PEOPLE, WELL ORGANIZED</div>
          <h1>A better way to<br />know your <em>team.</em></h1>
          <p>One calm, clear place to manage your people and keep your organization moving forward.</p>
          <div className="promo-foot"><ShieldCheck size={17} /> Secure access for your organization</div>
          <div className="promo-shape shape-one" /><div className="promo-shape shape-two" />
        </section>
        <section className="login-panel">
          <div className="login-form-wrap">
            <div className="login-mobile-welcome">Welcome back</div>
            <div className="login-overline">YOUR WORKSPACE</div>
            <h2>Sign in to StaffHub</h2>
            <p className="login-caption">Enter your details to access your account.</p>
            <form onSubmit={submit} className="login-form">
              <label htmlFor="login-email">Email address</label>
              <input id="login-email" type="email" autoComplete="username" placeholder="you@company.com" value={credentials.email}
                onChange={(event) => setCredentials({ ...credentials, email: event.target.value })} required />
              <div className="password-label"><label htmlFor="login-password">Password</label></div>
              <div className="password-field">
                <input id="login-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter your password" value={credentials.password}
                  onChange={(event) => setCredentials({ ...credentials, password: event.target.value })} required />
                <button type="button" className="password-toggle" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((value) => !value)}>
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {error && <div className="form-error" role="alert">{error}</div>}
              <button className="button button-primary login-submit" disabled={busy}>
                {busy ? <><span className="button-spinner" /> Signing in…</> : <>Sign in <ArrowRight size={17} /></>}
              </button>
            </form>
            <div className="login-security"><ShieldCheck size={15} /> Your account is protected with secure authentication</div>
          </div>
        </section>
      </div>
      <footer className="login-footer"><span>© {new Date().getFullYear()} StaffHub</span><span>Employee management, made simple.</span></footer>
    </div>
  )
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route element={<ProtectedRoute adminOnly />}>
            <Route path="employees" element={<EmployeesPage />} />
            <Route path="departments" element={<DepartmentsPage />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

export default function App() {
  return <BrowserRouter><AuthProvider><AppRoutes /></AuthProvider></BrowserRouter>
}
