import { useEffect, useState } from "react";
import {
  ArrowRight,
  Building2,
  CircleCheck,
  CircleX,
  Plus,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import api from "../services/api";
import useAuth from "../context/useAuth";

const errorMessage = (error) =>
  error.response?.data?.message || "Could not load workspace data.";
const initials = (name = "") =>
  name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export default function DashboardPage() {
  const { user } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.get("/employees"), api.get("/departments")])
      .then(([employeeResponse, departmentResponse]) => {
        setEmployees(employeeResponse.data.data);
        setDepartments(departmentResponse.data.data);
      })
      .catch((requestError) => setError(errorMessage(requestError)))
      .finally(() => setLoading(false));
  }, []);

  if (loading)
    return (
      <div className="flex min-h-[220px] items-center justify-center gap-[10px] text-[11px] text-[#8793a5]">
        <span className="inline-block size-[17px] rounded-full border-2 border-[#dce4f1] border-t-[#5277df] animate-[spin_0.75s_linear_infinite]" />{" "}
        Loading overview…
      </div>
    );
  if (error)
    return (
      <div className="rounded-[8px] border border-[#f0d8d9] bg-[#fff7f7] px-[15px] py-[13px] text-[11px] text-[#b84c54]">
        {error}
      </div>
    );

  const active = employees.filter(
    (employee) => employee.status === "Active",
  ).length;
  const inactive = employees.length - active;
  const recent = [...employees]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  if (user?.role !== "admin") {
    const employee = employees[0] || user.employee;
    return (
      <div className="flex flex-col gap-[18px]">
        <section className="flex items-center justify-between rounded-[11px] border border-[#dfe8ff] bg-gradient-to-r from-[#f3f6ff] via-[#f9fbff] to-[#f2f6ff] px-[27px] py-[24px] max-[650px]:px-[16px] max-[650px]:py-[19px]">
          <div>
            <span className="text-[9px] font-[720] tracking-[1.2px] text-[#92a0b3]">
              YOUR STAFFHUB
            </span>
            <h2 className="mb-[5px] mt-[8px] text-[21px] tracking-[-0.4px] text-[#243550] max-[650px]:text-[17px]">
              Welcome back, {user?.name?.split(" ")[0]}.
            </h2>
            <p className="m-0 text-[11px] text-[#8492a8] max-[650px]:max-w-[245px] max-[650px]:text-[10px] max-[650px]:leading-[1.5]">
              Your profile and employment details are right here whenever you
              need them.
            </p>
          </div>
          <div className="grid size-[51px] place-items-center rounded-[14px] bg-[#e6edff] text-[#587ce1] max-[650px]:size-[42px]">
            <Users size={25} />
          </div>
        </section>
        {employee ? (
          <section className="rounded-[10px] border border-[#e8edf3] bg-white p-[19px_21px] shadow-[0_2px_6px_#20334e05]">
            <div className="flex items-center justify-between gap-[16px]">
              <div>
                <h2 className="m-0 text-[13px] font-[660] text-[#24334b]">
                  Your employment
                </h2>
                <p className="mt-[5px] text-[10px] text-[#9aa4b2]">
                  Current information on file
                </p>
              </div>
              <Link
                className="inline-flex items-center gap-[5px] text-[10px] font-[620] text-[#5378da]"
                to="/profile"
              >
                View profile <ArrowRight size={15} />
              </Link>
            </div>
            <div className="mt-[23px] grid grid-cols-4 gap-[18px] max-[900px]:grid-cols-2 max-[650px]:grid-cols-2 max-[650px]:gap-[16px]">
              <div className="flex flex-col gap-[7px]">
                <span className="text-[10px] text-[#929dad]">Employee ID</span>
                <strong className="text-[11px] font-[610] text-[#34425a]">
                  {employee.employeeId}
                </strong>
              </div>
              <div className="flex flex-col gap-[7px]">
                <span className="text-[10px] text-[#929dad]">Department</span>
                <strong className="text-[11px] font-[610] text-[#34425a]">
                  {employee.department?.name || "—"}
                </strong>
              </div>
              <div className="flex flex-col gap-[7px]">
                <span className="text-[10px] text-[#929dad]">Designation</span>
                <strong className="text-[11px] font-[610] text-[#34425a]">
                  {employee.designation}
                </strong>
              </div>
              <div className="flex flex-col gap-[7px]">
                <span className="text-[10px] text-[#929dad]">Status</span>
                <strong>
                  <span
                    className={`inline-flex w-max items-center gap-[5px] rounded-[20px] px-[7px] py-[4px] text-[9px] font-[590] max-[650px]:px-[5px] max-[650px]:text-[8px] ${employee.status === "Active" ? "bg-[#eaf7ef] text-[#32885f]" : "bg-[#fbf3e7] text-[#ad7c38]"}`}
                  >
                    {employee.status}
                  </span>
                </strong>
              </div>
            </div>
          </section>
        ) : (
          <div className="flex flex-col items-center px-[15px] py-[38px] text-center text-[#a2adbc]">
            <Users size={28} />
            <h3 className="mb-[5px] mt-[11px] text-[13px] font-[650] text-[#39475e]">
              Your profile is being set up
            </h3>
            <p className="m-0 text-[10px] leading-[1.6] text-[#929eaf]">
              Please contact your administrator if you need help.
            </p>
          </div>
        )}
      </div>
    );
  }

  const stats = [
    {
      label: "Total employees",
      value: employees.length,
      Icon: Users,
      tone: "blue",
    },
    {
      label: "Active employees",
      value: active,
      Icon: CircleCheck,
      tone: "green",
    },
    {
      label: "Inactive employees",
      value: inactive,
      Icon: CircleX,
      tone: "amber",
    },
    {
      label: "Departments",
      value: departments.length,
      Icon: Building2,
      tone: "violet",
    },
  ];

  return (
    <div className="flex flex-col gap-[21px] max-[650px]:gap-[14px]">
      <div className="mb-px flex items-center justify-between max-[650px]:items-start max-[650px]:gap-[8px]">
        <div>
          <span className="text-[9px] font-[720] tracking-[1.2px] text-[#92a0b3]">
            YOUR ORGANIZATION AT A GLANCE
          </span>
          <h2 className="mb-[4px] mt-[7px] text-[20px] font-[680] tracking-[-0.35px] text-[#1e2b42] max-[650px]:text-[17px]">
            Good day, {user?.name?.split(" ")[0]}{" "}
            <span className="text-[16px] text-[#e8ae56]">✦</span>
          </h2>
          <p className="m-0 text-[11px] text-[#8a96a8] max-[650px]:max-w-[210px] max-[650px]:text-[10px] max-[650px]:leading-[1.5]">
            Here’s a snapshot of your team today.
          </p>
        </div>
        <Link
          to="/employees"
          className="inline-flex min-h-[38px] items-center justify-center gap-[8px] rounded-[7px] bg-[#4b73df] px-[14px] text-[11px] font-[630] text-white shadow-[0_2px_4px_#3a5fc51f] transition active:translate-y-px hover:bg-[#3d65d1] hover:shadow-[0_4px_12px_#3a5fc533] max-[650px]:min-h-[34px] max-[650px]:gap-[5px] max-[650px]:px-[9px] max-[650px]:text-[9px] max-[430px]:text-[0px]"
        >
          <Plus size={17} /> Add employee
        </Link>
      </div>

      <section className="grid grid-cols-4 gap-[15px] max-[900px]:grid-cols-2 max-[650px]:gap-[9px]">
        {stats.map(({ label, value, Icon, tone }) => (
          <article
            className="min-h-[133px] rounded-[10px] border border-[#e9edf3] bg-white px-[17px] pb-[13px] pt-[17px] shadow-[0_2px_6px_#20334e05] max-[650px]:min-h-[116px] max-[650px]:p-[12px]"
            key={label}
          >
            <div className="flex items-center justify-between text-[11px] font-[540] text-[#7d899b] max-[650px]:gap-[4px] max-[650px]:text-[9px]">
              <span>{label}</span>
              <span
                className={`grid size-[32px] place-items-center rounded-[8px] max-[650px]:size-[27px] ${tone === "blue" ? "bg-[#edf2ff] text-[#5277dc]" : tone === "green" ? "bg-[#e9f8f1] text-[#39a276]" : tone === "amber" ? "bg-[#fff5e6] text-[#c58a38]" : "bg-[#f3edfd] text-[#8561c5]"}`}
              >
                <Icon size={18} />
              </span>
            </div>
            <div className="mt-[7px] text-[28px] font-[680] leading-[1.1] tracking-[-0.9px] text-[#1b2940] max-[650px]:text-[25px]">
              {value}
            </div>
            <div className="mt-[9px] flex items-center gap-[6px] text-[9px] text-[#9aa4b2] max-[650px]:text-[8px]">
              <span className="size-[5px] rounded-full bg-[#a5b1c2]" /> Current
              organization total
            </div>
          </article>
        ))}
      </section>

      <div className="grid grid-cols-[minmax(0,1.7fr)_minmax(245px,0.92fr)] gap-[16px] max-[1150px]:grid-cols-[minmax(0,1.4fr)_minmax(220px,0.9fr)] max-[900px]:grid-cols-1">
        <section className="min-h-[306px] rounded-[10px] border border-[#e8edf3] bg-white p-[18px_19px] shadow-[0_2px_6px_#20334e05] max-[650px]:min-h-0 max-[650px]:p-[15px_13px]">
          <div className="flex items-center justify-between gap-[16px]">
            <div>
              <h2 className="m-0 text-[13px] font-[660] text-[#24334b] max-[650px]:text-[12px]">
                Recently added
              </h2>
              <p className="mt-[5px] text-[10px] text-[#9aa4b2]">
                Your newest team members
              </p>
            </div>
            <Link
              className="inline-flex items-center gap-[5px] text-[10px] font-[620] text-[#5378da] hover:text-[#345abd]"
              to="/employees"
            >
              All employees <ArrowRight size={15} />
            </Link>
          </div>
          {recent.length ? (
            <div className="mt-[16px]">
              {recent.map((employee) => (
                <div
                  className="grid min-h-[51px] grid-cols-[35px_minmax(135px,1fr)_minmax(80px,0.75fr)_auto] items-center gap-[10px] border-t border-[#f0f2f6] max-[650px]:grid-cols-[32px_minmax(95px,1fr)_minmax(58px,0.6fr)_auto] max-[650px]:gap-[6px]"
                  key={employee._id}
                >
                  <div className="grid size-[30px] place-items-center rounded-full bg-[#eff2f8] text-[9px] font-bold text-[#64738a]">
                    {initials(employee.fullName)}
                  </div>
                  <div className="flex min-w-0 flex-col gap-[4px]">
                    <strong className="truncate text-[10px] font-[620] text-[#35435a] max-[650px]:text-[9px]">
                      {employee.fullName}
                    </strong>
                    <span className="truncate text-[9px] text-[#96a0ae] max-[650px]:text-[8px]">
                      {employee.designation}
                    </span>
                  </div>
                  <span className="truncate text-[9px] text-[#96a0ae] max-[650px]:text-[8px]">
                    {employee.department?.name || "—"}
                  </span>
                  <span
                    className={`status-pill ${employee.status === "Active" ? "status-active" : "status-inactive"}`}
                  >
                    {employee.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center px-[12px] pb-[19px] pt-[36px] text-center text-[#a2adbc]">
              <Users size={25} />
              <h3 className="mb-[5px] mt-[11px] text-[13px] font-[650] text-[#39475e]">
                No employees yet
              </h3>
              <p className="m-0 text-[10px] leading-[1.6] text-[#929eaf]">
                Add your first employee to get started.
              </p>
              <Link
                className="mt-[14px] inline-flex items-center gap-[5px] text-[10px] font-[620] text-[#5378da]"
                to="/employees"
              >
                Go to employees <ArrowRight size={15} />
              </Link>
            </div>
          )}
        </section>

        <section className="min-h-[306px] rounded-[10px] border border-[#e8edf3] bg-white p-[18px_19px] shadow-[0_2px_6px_#20334e05] max-[900px]:min-h-[250px] max-[650px]:min-h-0 max-[650px]:p-[15px_13px]">
          <div className="flex items-center justify-between gap-[16px]">
            <div>
              <h2 className="m-0 text-[13px] font-[660] text-[#24334b] max-[650px]:text-[12px]">
                Departments
              </h2>
              <p className="mt-[5px] text-[10px] text-[#9aa4b2]">
                Employee count
              </p>
            </div>
            <Building2 size={18} className="heading-icon" />
          </div>
          {departments.length ? (
            <div className="mt-[22px] flex flex-col gap-[17px]">
              {departments.slice(0, 5).map((department) => {
                const count = employees.filter(
                  (employee) => employee.department?._id === department._id,
                ).length;
                return (
                  <div className="flex flex-col gap-[7px]" key={department._id}>
                    <div className="flex justify-between text-[10px] text-[#69768a]">
                      <span>{department.name}</span>
                      <strong className="text-[10px] font-[620] text-[#546176]">
                        {count}
                      </strong>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center px-[12px] pb-[19px] pt-[36px] text-center text-[#a2adbc]">
              <Building2 size={25} />
              <h3 className="mb-[5px] mt-[11px] text-[13px] font-[650] text-[#39475e]">
                No departments yet
              </h3>
              <p className="m-0 text-[10px] leading-[1.6] text-[#929eaf]">
                Create departments to organize your team.
              </p>
            </div>
          )}
          <Link
            className="mt-[19px] flex items-center justify-between border-t border-[#f0f2f6] pt-[13px] text-[10px] font-[610] text-[#5b7cdb]"
            to="/departments"
          >
            Manage departments <ArrowRight size={15} />
          </Link>
        </section>
      </div>
    </div>
  );
}
