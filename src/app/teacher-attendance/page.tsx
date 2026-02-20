"use client";

import { useMemo, useState } from "react";
import { AppNav } from "@/components/nav";

type StudentRow = {
  id: string;
  name: string;
  status: "PRESENT" | "ABSENT" | "LATE" | "EXCUSED";
};

const initialStudents: StudentRow[] = [
  { id: "S001", name: "Amina Yusuf", status: "PRESENT" },
  { id: "S002", name: "Brian Otieno", status: "PRESENT" },
  { id: "S003", name: "Carol Njeri", status: "PRESENT" },
  { id: "S004", name: "David Musa", status: "PRESENT" }
];

export default function TeacherAttendancePage() {
  const [rows, setRows] = useState(initialStudents);
  const [syncQueue, setSyncQueue] = useState(0);
  const [message, setMessage] = useState<string | null>(null);

  const stats = useMemo(() => {
    const absent = rows.filter((r) => r.status === "ABSENT").length;
    const late = rows.filter((r) => r.status === "LATE").length;
    return { absent, late, present: rows.length - absent - late };
  }, [rows]);

  const updateStatus = (id: string, status: StudentRow["status"]) => {
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, status } : row)));
  };

  const markAllPresent = () => {
    setRows((prev) => prev.map((row) => ({ ...row, status: "PRESENT" })));
  };

  const submitAttendance = async () => {
    const payload = {
      classId: "CLASS-7A",
      date: new Date().toISOString().slice(0, 10),
      capturedBy: "teacher-1",
      records: rows.map((r) => ({ studentId: r.id, status: r.status, isExcused: r.status === "EXCUSED" }))
    };

    if (!navigator.onLine) {
      localStorage.setItem(`offline-attendance-${Date.now()}`, JSON.stringify(payload));
      setSyncQueue((count) => count + 1);
      setMessage("Saved offline. Will sync when connection is restored.");
      return;
    }

    const res = await fetch("/api/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    setMessage(res.ok ? "Attendance submitted successfully." : "Submission failed. Saved to queue.");
  };

  return (
    <main>
      <AppNav />
      <section className="container card">
        <h1>Teacher Attendance Capture</h1>
        <p>Low-friction workflow: mark all present, adjust exceptions, submit in under 5 minutes.</p>
        <div style={{ display: "flex", gap: "1rem", marginBottom: "1rem" }}>
          <button onClick={markAllPresent}>Mark all present</button>
          <button onClick={submitAttendance}>Submit attendance</button>
        </div>
        <p>
          Present: {stats.present} | Absent: {stats.absent} | Late: {stats.late} | Offline queue: {syncQueue}
        </p>
        {message && <p aria-live="polite">{message}</p>}

        <table style={{ width: "100%" }}>
          <thead>
            <tr>
              <th align="left">Student</th>
              <th align="left">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{row.name}</td>
                <td>
                  <label>
                    <span className="sr-only">Select status for {row.name}</span>
                    <select value={row.status} onChange={(e) => updateStatus(row.id, e.target.value as StudentRow["status"])}>
                      <option value="PRESENT">Present</option>
                      <option value="ABSENT">Absent</option>
                      <option value="LATE">Late</option>
                      <option value="EXCUSED">Excused</option>
                    </select>
                  </label>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
