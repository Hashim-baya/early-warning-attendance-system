import Link from "next/link";
import { AppNav } from "@/components/nav";

export default function HomePage() {
  return (
    <main>
      <AppNav />
      <section className="container card">
        <h1>Early Warning Attendance + Retention System</h1>
        <p>
          This platform captures daily attendance, computes explainable risk scores, sends guardian alerts,
          and tracks interventions until students are stabilized.
        </p>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <Link href="/teacher-attendance">Start Attendance</Link>
          <Link href="/dashboard">View Dashboard</Link>
        </div>
      </section>

      <section className="container grid" aria-label="Core workflows">
        <article className="card">
          <h3>1. Fast Daily Attendance</h3>
          <p>2-5 minute per class workflow with offline queue and safe sync.</p>
        </article>
        <article className="card">
          <h3>2. Early Warning Engine</h3>
          <p>Rule-based scoring with transparent reasons teachers can trust.</p>
        </article>
        <article className="card">
          <h3>3. Parent Communication</h3>
          <p>Threshold-based messaging with opt-out and anti-spam controls.</p>
        </article>
        <article className="card">
          <h3>4. Structured Interventions</h3>
          <p>Case workflow for calls, counseling, home visits, and referrals.</p>
        </article>
      </section>
    </main>
  );
}
