import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

const attendanceSchema = z.object({
  classId: z.string(),
  date: z.string().date(),
  capturedBy: z.string(),
  records: z.array(
    z.object({
      studentId: z.string(),
      status: z.enum(["PRESENT", "ABSENT", "LATE", "EXCUSED"]),
      isExcused: z.boolean().optional()
    })
  )
});

export async function POST(request: Request) {
  const payload = attendanceSchema.parse(await request.json());

  const result = await db.$transaction(
    payload.records.map((record) =>
      db.attendanceRecord.upsert({
        where: {
          studentId_classId_date: {
            studentId: record.studentId,
            classId: payload.classId,
            date: new Date(payload.date)
          }
        },
        update: {
          status: record.status,
          isExcused: record.isExcused ?? false,
          capturedBy: payload.capturedBy
        },
        create: {
          studentId: record.studentId,
          classId: payload.classId,
          date: new Date(payload.date),
          status: record.status,
          isExcused: record.isExcused ?? false,
          capturedBy: payload.capturedBy
        }
      })
    )
  );

  await db.auditLog.create({
    data: {
      actorUserId: payload.capturedBy,
      action: "ATTENDANCE_SUBMIT",
      targetType: "Class",
      targetId: payload.classId,
      payload: JSON.stringify({ date: payload.date, count: payload.records.length })
    }
  });

  return NextResponse.json({ saved: result.length });
}
