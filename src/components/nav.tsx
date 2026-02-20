import Link from "next/link";

export const AppNav = () => (
  <nav className="container" style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
    <strong>EWS</strong>
    <Link href="/">Overview</Link>
    <Link href="/teacher-attendance">Teacher Attendance</Link>
    <Link href="/dashboard">Admin Dashboard</Link>
  </nav>
);
