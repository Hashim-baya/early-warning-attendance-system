import { db } from "@/lib/db";
import { AppNav } from "@/components/nav";
import { RiskBadge } from "@/components/risk-badge";

export default async function DashboardPage() {
  const [recentRisks, openCases, attendanceSubmittedToday] = await Promise.all([
    db.riskSnapshot.findMany({
      orderBy: { date: "desc" },
      include: { student: true },
      take: 10
    }),
    db.case.count({ where: { status: "OPEN" } }),
    db.attendanceRecord.count({
      where: {
        date: {
          gte: new Date(new Date().setHours(0, 0, 0, 0))
        }
      }
    })
  ]);

  return (
    <main>
      <AppNav />
      <section className="container grid">
        <article className="card">
          <h3>Open intervention cases</h3>
          <p style={{ fontSize: "2rem", margin: 0 }}>{openCases}</p>
        </article>
        <article className="card">
          <h3>Attendance records today</h3>
          <p style={{ fontSize: "2rem", margin: 0 }}>{attendanceSubmittedToday}</p>
        </article>
      </section>

      <section className="container card">
        <h2>Top at-risk learners</h2>
        <table style={{ width: "100%" }}>
          <thead>
            <tr>
              <th align="left">Learner</th>
              <th align="left">Risk score</th>
              <th align="left">Level</th>
              <th align="left">Reasons</th>
            </tr>
          </thead>
          <tbody>
            {recentRisks.map((risk) => (
              <tr key={risk.id}>
                <td>{risk.student.firstName} {risk.student.lastName}</td>
                <td>{risk.score}</td>
                <td><RiskBadge level={risk.level} /></td>
                <td>{JSON.parse(risk.reasons).join("; ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
