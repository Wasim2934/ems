import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Building2,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Users,
  X,
  UserRound,
} from "lucide-react";
import useAuth from "../context/useAuth";

const pageTitles = {
  "/dashboard": ["Overview", "Here’s what’s happening across your team."],
  "/employees": ["Employees", "Manage your people and their information."],
  "/departments": ["Departments", "Organize your team by department."],
  "/profile": ["My profile", "Your personal employee information."],
};

export default function AppLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [title, subtitle] = pageTitles[location.pathname] || pageTitles["/dashboard"];
  const initials = (user?.name || "U")
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const closeMenu = () => setDrawerOpen(false);
  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="flex min-h-screen bg-[#f6f8fb]">
      {drawerOpen && (
        <button
          className="fixed inset-0 z-40 border-0 bg-[#101b2e67] max-[650px]:block"
          aria-label="Close navigation"
          onClick={closeMenu}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-20 flex w-[252px] flex-col px-[17px] pb-[18px] pt-[27px] text-white bg-[#101b2e] max-[1150px]:w-[224px] max-[900px]:w-[205px] max-[650px]:z-[45] max-[650px]:w-[min(285px,84vw)] max-[650px]:shadow-[15px_0_40px_#0e1a2e30] max-[650px]:transition-transform max-[650px]:duration-[220ms] ${drawerOpen ? "max-[650px]:translate-x-0" : "max-[650px]:-translate-x-[105%]"}`}
      >
        <div className="flex h-[34px] items-center gap-[10px] px-[10px] text-[20px] font-[740] tracking-[-0.8px] text-[#f7f9fd]">
          <span className="grid size-[30px] place-items-center rounded-[9px] bg-[#4a74df] text-white shadow-[0_4px_12px_#3856a244]">
            <Users size={19} strokeWidth={2.6} />
          </span>
          <span>
            staff<span>hub</span>
          </span>
          <button
            className="hidden size-8 flex-none place-items-center rounded-md text-[#aab4c4] max-[650px]:ml-auto max-[650px]:grid"
            aria-label="Close navigation"
            onClick={closeMenu}
          >
            <X size={18} />
          </button>
        </div>
        <div className="mx-[10px] mb-[12px] mt-[43px] text-[10px] font-bold tracking-[1.15px] text-[#64728a]">
          WORKSPACE
        </div>
        <nav className="flex flex-col gap-[5px]">
          <NavLink
            to="/dashboard"
            onClick={closeMenu}
            className={({ isActive }) =>
              `flex min-h-[43px] items-center gap-[12px] rounded-[8px] px-[12px] text-[13px] font-[520] text-[#a7b2c5] transition-colors duration-[160ms] hover:bg-white/[0.05] hover:text-white ${isActive ? "bg-[#293a5a] text-white shadow-[inset_3px_0_#7899f2] [&_svg]:text-[#a7bcff]" : ""}`
            }
          >
            <LayoutDashboard size={18} /> <span>Dashboard</span>
          </NavLink>
          {user?.role === "admin" && (
            <>
              <NavLink
                to="/employees"
                onClick={closeMenu}
                className={({ isActive }) =>
                  `flex min-h-[43px] items-center gap-[12px] rounded-[8px] px-[12px] text-left text-[13px] font-[520] text-[#a7b2c5] transition-colors duration-[160ms] hover:bg-white/[0.05] hover:text-white ${isActive ? "bg-[#293a5a] text-white shadow-[inset_3px_0_#7899f2] [&_svg]:text-[#a7bcff]" : ""}`
                }
              >
                <Users size={18} /> <span>Employees</span>
              </NavLink>
              <NavLink
                to="/departments"
                onClick={closeMenu}
                className={({ isActive }) =>
                  `flex min-h-[43px] items-center gap-[12px] rounded-[8px] px-[12px] text-left text-[13px] font-[520] text-[#a7b2c5] transition-colors duration-[160ms] hover:bg-white/[0.05] hover:text-white ${isActive ? "bg-[#293a5a] text-white shadow-[inset_3px_0_#7899f2] [&_svg]:text-[#a7bcff]" : ""}`
                }
              >
                <Building2 size={18} /> <span>Departments</span>
              </NavLink>
            </>
          )}
          <div className="mx-[10px] mb-[12px] mt-[31px] text-[10px] font-bold tracking-[1.15px] text-[#64728a]">
            ACCOUNT
          </div>
          <NavLink
            to="/profile"
            onClick={closeMenu}
            className={({ isActive }) =>
              `flex min-h-[43px] items-center gap-[12px] rounded-[8px] px-[12px] text-left text-[13px] font-[520] text-[#a7b2c5] transition-colors duration-[160ms] hover:bg-white/[0.05] hover:text-white ${isActive ? "bg-[#293a5a] text-white shadow-[inset_3px_0_#7899f2] [&_svg]:text-[#a7bcff]" : ""}`
            }
          >
            <UserRound size={18} /> <span>My profile</span>
          </NavLink>
        </nav>

        <div className="mt-auto">

          <button
            className="flex min-h-[43px] w-full items-center gap-[12px] rounded-[8px] px-[12px] text-left text-[13px] font-[520] text-[#a7b2c5] transition-colors hover:bg-white/[0.05] hover:text-white"
            onClick={handleLogout}
          >

            <LogOut size={18} />
            <span>Sign out</span>
          </button>
        </div>

      </aside>

      <div className="flex min-h-screen w-[calc(100%-252px)] flex-col ml-[252px] max-[1150px]:w-[calc(100%-224px)] max-[1150px]:ml-[224px] max-[900px]:w-[calc(100%-205px)] max-[900px]:ml-[205px] max-[650px]:w-full max-[650px]:ml-0">
        <header className="sticky top-0 z-10 flex h-[70px] items-center justify-between border-b border-[#e8edf3] bg-white/[0.925] px-[42px] backdrop-blur-[12px] max-[1150px]:px-[28px] max-[900px]:h-[64px] max-[900px]:px-[21px] max-[650px]:h-[59px] max-[650px]:gap-[8px] max-[650px]:px-[15px]">
          <button
            className="hidden size-[31px] place-items-center rounded-md text-[#596981] max-[650px]:grid"
            aria-label="Open navigation"
            onClick={() => setDrawerOpen(true)}
          >
            <Menu size={21} />
          </button>



          <div className="flex items-center gap-[11px] text-[12px] text-[#98a2b3] max-[650px]:gap-[7px] max-[650px]:text-[10px]">
            <span>StaffHub</span>
            <span className="text-[#c4cbd5]">/</span>
            <strong className="font-semibold text-[#34425a]">{title}</strong>
          </div>



          <div className="flex items-center gap-[25px] max-[650px]:gap-[8px]">
            <span className="text-[11px] text-[#7e899b] max-[650px]:hidden">
              {new Date().toLocaleDateString(undefined, {
                weekday: "short",
                month: "short",
                day: "numeric",
              })}
            </span>
            <div className="relative">
              <button
                className="flex items-center gap-[9px] p-[4px] text-[#8994a6] max-[650px]:p-[2px]"
                onClick={() => setAccountOpen((open) => !open)}
                aria-expanded={accountOpen}
              >
                <span className="grid size-[34px] flex-none place-items-center rounded-full bg-[#e8efff] text-[11px] font-bold text-[#4a68af] max-[650px]:size-[30px]">
                  {initials}
                </span>
                <span className="flex min-w-[105px] flex-col gap-[3px] text-left max-[650px]:hidden">
                  <strong className="text-[11px] font-[650] text-[#25334b]">
                    {user?.name}
                  </strong>
                  <small className="text-[10px] text-[#8d98a9]">
                    {user?.role === "admin" ? "Administrator" : "Employee"}
                  </small>
                </span>
                <ChevronDown size={15} />
              </button>
              {accountOpen && (
                <div className="absolute right-0 top-[calc(100%+13px)] z-[15] min-w-[160px] rounded-[9px] border border-[#e8edf3] bg-white p-[5px] shadow-[0_12px_30px_#17243b1a]">
                  <button
                    className="flex w-full items-center gap-[9px] rounded-[6px] p-[9px] text-left text-[12px] text-[#45536b] hover:bg-[#f5f7fb]"
                    onClick={() => {
                      navigate("/profile");
                      setAccountOpen(false);
                    }}
                  >
                    <UserRound size={16} /> My profile
                  </button>
                  <button
                    className="flex w-full items-center gap-[9px] rounded-[6px] p-[9px] text-left text-[12px] text-[#45536b] hover:bg-[#f5f7fb]"
                    onClick={handleLogout}
                  >
                    <LogOut size={16} /> Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1510px] flex-1 px-[42px] pb-[45px] pt-[34px] max-[1150px]:px-[28px] max-[900px]:px-[21px] max-[900px]:pb-[35px] max-[900px]:pt-[27px] max-[650px]:px-[14px] max-[650px]:pb-[30px] max-[650px]:pt-[22px]">
          <div className="mb-[25px] max-[650px]:mb-[18px]">
            <div>
              <h1 className="m-0 text-[23px] font-[690] tracking-[-0.55px] text-[#1c2a41] max-[650px]:text-[20px]">
                {title}
              </h1>
              <p className="mt-[7px] text-[12px] text-[#8994a5] max-[650px]:text-[10px]">
                {subtitle}
              </p>
            </div>
          </div>
          <Outlet />
        </main>

      </div>
    </div>
  );
}
