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
      <div className="page-loading">
        <span className="spinner" /> Loading overview…
      </div>
    );
  if (error) return <div className="alert alert-error">{error}</div>;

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
      <div className="employee-home">
        <section className="welcome-card">
          <div>
            <span className="eyebrow">YOUR STAFFHUB</span>
            <h2>Welcome back, {user?.name?.split(" ")[0]}.</h2>
            <p>
              Your profile and employment details are right here whenever you
              need them.
            </p>
          </div>
          <div className="welcome-icon">
            <Users size={25} />
          </div>
        </section>
        {employee ? (
          <section className="panel employee-summary">
            <div className="panel-heading">
              <div>
                <h2>Your employment</h2>
                <p>Current information on file</p>
              </div>
              <Link className="text-link" to="/profile">
                View profile <ArrowRight size={15} />
              </Link>
            </div>
            <div className="profile-summary-grid">
              <div>
                <span>Employee ID</span>
                <strong>{employee.employeeId}</strong>
              </div>
              <div>
                <span>Department</span>
                <strong>{employee.department?.name || "—"}</strong>
              </div>
              <div>
                <span>Designation</span>
                <strong>{employee.designation}</strong>
              </div>
              <div>
                <span>Status</span>
                <strong>
                  <span
                    className={`status-pill ${employee.status === "Active" ? "status-active" : "status-inactive"}`}
                  >
                    {employee.status}
                  </span>
                </strong>
              </div>
            </div>
          </section>
        ) : (
          <div className="empty-state">
            <Users size={28} />
            <h3>Your profile is being set up</h3>
            <p>Please contact your administrator if you need help.</p>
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
    <div className="dashboard-stack">
      <div className="dashboard-welcome">
        <div>
          <span className="eyebrow">YOUR ORGANIZATION AT A GLANCE</span>
          <h2>
            Good day, {user?.name?.split(" ")[0]}{" "}
            <span className="wave">✦</span>
          </h2>
          <p>Here’s a snapshot of your team today.</p>
        </div>
        <Link to="/employees" className="button button-primary">
          <Plus size={17} /> Add employee
        </Link>
      </div>
      <section className="stats-grid">
        {stats.map(({ label, value, Icon, tone }) => (
          <article className="stat-card" key={label}>
            <div className="stat-top">
              <span>{label}</span>
              <span className={`stat-icon icon-${tone}`}>
                <Icon size={18} />
              </span>
            </div>
            <div className="stat-value">{value}</div>
            <div className="stat-bottom">
              <span className="stat-neutral-dot" /> Current organization total
            </div>
          </article>
        ))}
      </section>
      <div className="dashboard-lower">
        <section className="panel recent-panel">
          <div className="panel-heading">
            <div>
              <h2>Recently added</h2>
              <p>Your newest team members</p>
            </div>
            <Link className="text-link" to="/employees">
              All employees <ArrowRight size={15} />
            </Link>
          </div>
          {recent.length ? (
            <div className="recent-list">
              {recent.map((employee) => (
                <div className="recent-row" key={employee._id}>
                  <div className="avatar recent-avatar">
                    {initials(employee.fullName)}
                  </div>
                  <div className="recent-person">
                    <strong>{employee.fullName}</strong>
                    <span>{employee.designation}</span>
                  </div>
                  <span className="recent-dept">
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
            <div className="empty-state compact">
              <Users size={25} />
              <h3>No employees yet</h3>
              <p>Add your first employee to get started.</p>
              <Link className="text-link" to="/employees">
                Go to employees <ArrowRight size={15} />
              </Link>
            </div>
          )}
        </section>
        <section className="panel departments-panel">
          <div className="panel-heading">
            <div>
              <h2>Departments</h2>
              <p>Team distribution</p>
            </div>
            <Building2 size={18} className="heading-icon" />
          </div>
          {departments.length ? (
            <div className="department-bars">
              {departments.slice(0, 5).map((department, index) => {
                const count = employees.filter(
                  (employee) => employee.department?._id === department._id,
                ).length;
                const percentage = employees.length
                  ? Math.max((count / employees.length) * 100, count ? 10 : 0)
                  : 0;
                return (
                  <div className="department-bar-row" key={department._id}>
                    <div className="bar-label">
                      <span>{department.name}</span>
                      <strong>{count}</strong>
                    </div>
                    <div className="bar-track">
                      <span
                        className={`bar-fill bar-color-${index % 4}`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="empty-state compact">
              <Building2 size={25} />
              <h3>No departments yet</h3>
              <p>Create departments to organize your team.</p>
            </div>
          )}
          <Link className="department-manage-link" to="/departments">
            Manage departments <ArrowRight size={15} />
          </Link>
        </section>
      </div>
    </div>
  );
}
