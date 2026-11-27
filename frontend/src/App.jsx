import { useState } from "react";
import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
} from "react-router-dom";
import { ArrowRight, Eye, EyeOff, ShieldCheck, Users } from "lucide-react";
import { AuthProvider } from "./context/AuthContext";
import useAuth from "./context/useAuth";
import AppLayout from "./layouts/AppLayout";
import DashboardPage from "./pages/DashboardPage";
import EmployeesPage from "./pages/EmployeesPage";
import DepartmentsPage from "./pages/DepartmentsPage";
import ProfilePage from "./pages/ProfilePage";

function ProtectedRoute({ adminOnly = false }) {
  const { user, loading } = useAuth();
  if (loading)
    return (
      <div className="flex min-h-screen items-center justify-center gap-[10px] bg-[#f6f8fb] text-[11px] text-[#8793a5]">
        <span className="inline-block size-[17px] rounded-full border-2 border-[#dce4f1] border-t-[#5277df] animate-[spin_0.75s_linear_infinite]" />
        <span>Loading your workspace…</span>
      </div>
    );
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== "admin")
    return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}

function LoginPage() {
  const { user, loading, login } = useAuth();
  const [credentials, setCredentials] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  if (loading)
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f6f8fb]">
        <span className="inline-block size-[17px] rounded-full border-2 border-[#dce4f1] border-t-[#5277df] animate-[spin_0.75s_linear_infinite]" />
      </div>
    );
  if (user) return <Navigate to="/dashboard" replace />;

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(credentials.email.trim()) ||
      !credentials.password
    ) {
      setError("Enter a valid email address and password.");
      return;
    }
    setBusy(true);
    try {
      await login({
        email: credentials.email.trim(),
        password: credentials.password,
      });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to sign in. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-white px-[6.3%] pt-[25px] max-[430px]:px-[18px] max-[430px]:pt-[20px]">
      <div className="flex items-center gap-[10px] text-[20px] font-[740] tracking-[-0.8px] text-[#1a2841]">
        <span className="grid size-[30px] place-items-center rounded-[9px] bg-[#4a74df] text-white shadow-[0_4px_12px_#3856a244]">
          <Users size={20} strokeWidth={2.6} />
        </span>
        <span>
          staff<span>hub</span>
        </span>
      </div>

      <div className="mx-auto grid w-[min(100%,1040px)] min-h-[570px] flex-1 grid-cols-2 items-center gap-[7%] px-0 py-[26px] max-[430px]:min-h-0 max-[430px]:grid-cols-1 max-[430px]:content-center max-[430px]:gap-0 max-[430px]:py-[35px]">
        <section className="relative flex min-h-[440px] flex-col justify-center overflow-hidden rounded-[14px] bg-gradient-to-br from-[#152846] via-[#203b66] to-[#29477a] px-[42px] py-[42px] text-white max-[430px]:hidden">
          <div className="flex items-center gap-[8px] text-[12px] font-[650] tracking-[1.4px] text-[#bbc8df]">
            <span className="size-[8px] rounded-full bg-[#75d1aa] shadow-[0_0_0_4px_#75d1aa23]" />{" "}
            PEOPLE, WELL ORGANIZED
          </div>
          <h1 className="relative z-[1] mb-[14px] mt-[22px] text-[clamp(32px,4vw,45px)] font-[660] leading-[1.12] tracking-[-1.7px]">
            A better way to
            <br />
            know your <em className="not-italic text-[#9db8fa]">team.</em>
          </h1>
          <p className="relative z-[1] max-w-[335px] text-[12px] leading-[1.8] text-[#c1ccdc]">
            One calm, clear place to manage your people and keep your
            organization moving forward.
          </p>
          <div className="relative z-[1] mt-[44px] flex items-center gap-[8px] text-[10px] text-[#bbc9de]">
            <ShieldCheck className="text-[#8eaae6]" size={17} /> Secure access
            for your organization
          </div>
          <div className="absolute -right-[155px] -top-[165px] size-[350px] rounded-full border border-[#ffffff0c] shadow-[0_0_0_35px_#ffffff06,0_0_0_70px_#ffffff04]" />
          <div className="absolute -bottom-[180px] -right-[85px] size-[250px] rounded-full border border-[#ffffff0c] bg-[#ffffff05]" />
        </section>

        <section className="flex justify-center max-[430px]:justify-start">
          <div className="w-[min(100%,370px)] max-[430px]:w-full">
            <div className="hidden max-[430px]:mb-[24px] max-[430px]:block max-[430px]:text-[11px] max-[430px]:font-[620] max-[430px]:text-[#61749c]">
              Welcome back
            </div>
            <div className="text-[9px] font-bold tracking-[1.2px] text-[#8d9bb2]">
              YOUR WORKSPACE
            </div>
            <h2 className="mb-[6px] mt-[9px] text-[24px] font-[680] tracking-[-0.7px] text-[#1e2d45] max-[430px]:text-[22px]">
              Sign in to StaffHub
            </h2>
            <p className="m-0 text-[12px] text-[#8b97a8]">
              Enter your details to access your account.
            </p>

            <form onSubmit={submit} className="mt-[25px] flex flex-col">
              <label
                className="text-[10px] font-[620] text-[#4b5a71]"
                htmlFor="login-email"
              >
                Email address
              </label>
              <input
                className="mb-[17px] mt-[7px] h-[40px] w-full rounded-[6px] border border-[#e1e6ed] px-[11px] text-[11px] text-[#34425a] outline-0 placeholder:text-[#aab3c0] focus:border-[#8ba4ec] focus:shadow-[0_0_0_3px_#5077df14]"
                id="login-email"
                type="email"
                autoComplete="username"
                placeholder="you@company.com"
                value={credentials.email}
                onChange={(event) =>
                  setCredentials({ ...credentials, email: event.target.value })
                }
                required
              />

              <div className="mb-[7px] flex items-center justify-between">
                <label
                  className="text-[10px] font-[620] text-[#4b5a71]"
                  htmlFor="login-password"
                >
                  Password
                </label>
              </div>

              <div className="relative rounded-[6px] border border-[#e1e6ed] focus-within:border-[#8ba4ec] focus-within:shadow-[0_0_0_3px_#5077df14]">
                <input
                  className="h-[40px] w-full rounded-[6px] border-0 bg-transparent px-[11px] pr-[39px] text-[11px] text-[#34425a] outline-0 placeholder:text-[#aab3c0]"
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={credentials.password}
                  onChange={(event) =>
                    setCredentials({
                      ...credentials,
                      password: event.target.value,
                    })
                  }
                  required
                />

                <button
                  type="button"
                  className="absolute right-[4px] top-0 grid size-[33px] h-[38px] place-items-center border-0 bg-transparent text-[#919cac] hover:text-[#536dba]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((value) => !value)}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>

              {error && (
                <div
                  className="mt-[12px] rounded-[6px] border border-[#f3d9d9] bg-[#fff7f7] px-[10px] py-[9px] text-[10px] text-[#bd454d]"
                  role="alert"
                >
                  {error}
                </div>
              )}

              <button
                className="mt-[22px] inline-flex h-[41px] w-full items-center justify-center gap-[8px] rounded-[7px] bg-[#4b73df] px-[14px] text-[11px] font-[630] text-white shadow-[0_2px_4px_#3a5fc51f] disabled:cursor-not-allowed disabled:opacity-70 hover:bg-[#3d65d1]"
                disabled={busy}
              >
                {busy ? (
                  <>
                    <span className="inline-block size-[13px] rounded-full border-2 border-white/[0.4] border-t-white animate-[spin_0.75s_linear_infinite]" />{" "}
                    Signing in…
                  </>
                ) : (
                  <>
                    Sign in <ArrowRight size={17} />
                  </>
                )}
              </button>
            </form>

            <div className="mt-[19px] flex items-center justify-center gap-[7px] text-[9px] text-[#a0a9b6] [&_svg]:text-[#7b9bda]">
              <ShieldCheck size={15} /> Your account is protected with secure
              authentication
            </div>
          </div>
        </section>
      </div>

      <footer className="flex justify-between border-t border-[#d0d6de] py-[17px] text-[12px] text-[#a3acb8] max-[430px]:gap-[9px] max-[430px]:text-[8px]">
        <span>&copy; {new Date().getFullYear()} StaffHub</span>
        <span>Employee management, made simple.</span>
      </footer>
    </div>
  );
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
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
