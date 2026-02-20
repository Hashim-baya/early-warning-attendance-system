import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

const caseSchema = z.object({
  studentId: z.string(),
  ownerRole: z.enum(["TEACHER", "COUNSELOR", "ADMIN"]),
  latestSummary: z.string().optional()
});

export async function POST(request: Request) {
  const payload = caseSchema.parse(await request.json());

  const existing = await db.case.findFirst({
    where: {
      studentId: payload.studentId,
      status: "OPEN"
    }
  });

  if (existing) {
    return NextResponse.json(existing);
  }

  const created = await db.case.create({
    data: {
      studentId: payload.studentId,
      status: "OPEN",
      ownerRole: payload.ownerRole,
      latestSummary: payload.latestSummary
    }
  });

  return NextResponse.json(created, { status: 201 });
}
