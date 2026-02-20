import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

const messageSchema = z.object({
  studentId: z.string(),
  templateKey: z.string(),
  body: z.string()
});

export async function POST(request: Request) {
  const payload = messageSchema.parse(await request.json());

  const guardians = await db.guardian.findMany({
    where: {
      studentId: payload.studentId,
      optedOut: false
    }
  });

  const logs = await db.$transaction(
    guardians.map((guardian) =>
      db.messageLog.create({
        data: {
          studentId: payload.studentId,
          guardianPhone: guardian.phone,
          templateKey: payload.templateKey,
          body: payload.body,
          status: "QUEUED"
        }
      })
    )
  );

  return NextResponse.json({ queued: logs.length });
}
