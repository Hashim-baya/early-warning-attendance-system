import { addDays, differenceInCalendarDays, format } from "date-fns";
import type { AttendanceRecord } from "@prisma/client";
import type { RiskResult } from "@/lib/types";

const SCHOOL_DAYS_WINDOW = 10;

const levelFromScore = (score: number): RiskResult["level"] => {
  if (score >= 10) return "HIGH";
  if (score >= 5) return "MEDIUM";
  return "LOW";
};

export const scoreRisk = (studentId: string, records: AttendanceRecord[]): RiskResult => {
  const sorted = [...records].sort((a, b) => a.date.getTime() - b.date.getTime());
  let score = 0;
  const reasons: string[] = [];

  const unexcusedAbsences = sorted.filter((r) => r.status === "ABSENT" && !r.isExcused);
  score += unexcusedAbsences.length * 3;
  if (unexcusedAbsences.length > 0) {
    reasons.push(`Unexcused absences: ${unexcusedAbsences.length} (+${unexcusedAbsences.length * 3})`);
  }

  for (let i = 1; i < sorted.length; i += 1) {
    const prev = sorted[i - 1];
    const current = sorted[i];
    const isConsecutive =
      prev.status === "ABSENT" &&
      current.status === "ABSENT" &&
      differenceInCalendarDays(current.date, prev.date) <= 1;

    if (isConsecutive) {
      score += 5;
      reasons.push(`Consecutive absences detected ending ${format(current.date, "dd MMM yyyy")} (+5)`);
      break;
    }
  }

  const recent = sorted.slice(-SCHOOL_DAYS_WINDOW);
  const presentEquivalent = recent.filter((r) => r.status === "PRESENT" || r.status === "LATE" || r.status === "EXCUSED").length;

  if (recent.length >= 5) {
    const percentage = Math.round((presentEquivalent / recent.length) * 100);
    if (percentage < 80) {
      score += 4;
      reasons.push(`Attendance ${percentage}% over last ${recent.length} school days (+4)`);
    }
  }

  return {
    studentId,
    score,
    level: levelFromScore(score),
    reasons: reasons.length ? reasons : ["No risk indicators detected"]
  };
};

export const absenceMessageTemplate = (studentName: string, date: Date): string =>
  `School notice: ${studentName} was absent today (${format(date, "dd MMM yyyy")}). Reply 1 if excused, 2 if not.`;

export const escalationTemplate = (studentName: string, level: "MEDIUM" | "HIGH"): string => {
  if (level === "HIGH") {
    return `Urgent: ${studentName} is at high attendance risk. Meeting requested. Call the school.`;
  }
  return `Notice: ${studentName} has missed multiple days in 2 weeks. Please contact the class teacher.`;
};

export const shouldEscalate = (current: "LOW" | "MEDIUM" | "HIGH", previous?: "LOW" | "MEDIUM" | "HIGH") => {
  if (!previous) return current !== "LOW";
  const weight = { LOW: 0, MEDIUM: 1, HIGH: 2 };
  return weight[current] > weight[previous];
};

export const nextFollowUpDate = () => addDays(new Date(), 3);
