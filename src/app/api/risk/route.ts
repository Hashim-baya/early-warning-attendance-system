import { NextResponse } from "next/server";
import { subDays } from "date-fns";
import { db } from "@/lib/db";
import { scoreRisk } from "@/lib/risk-engine";

export async function POST() {
  const students = await db.student.findMany({
    include: {
      attendances: {
        where: { date: { gte: subDays(new Date(), 14) } }
      },
      riskSnapshots: {
        orderBy: { date: "desc" },
        take: 1
      }
    }
  });

  const results = await db.$transaction(
    students.map((student) => {
      const risk = scoreRisk(student.id, student.attendances);
      return db.riskSnapshot.create({
        data: {
          studentId: student.id,
          date: new Date(),
          score: risk.score,
          level: risk.level,
          reasons: JSON.stringify(risk.reasons)
        }
      });
    })
  );

  return NextResponse.json({ processed: results.length });
}
