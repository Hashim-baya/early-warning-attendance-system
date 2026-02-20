export type AttendanceInput = {
  studentId: string;
  status: "PRESENT" | "ABSENT" | "LATE" | "EXCUSED";
  isExcused?: boolean;
};

export type RiskResult = {
  studentId: string;
  score: number;
  level: "LOW" | "MEDIUM" | "HIGH";
  reasons: string[];
};
