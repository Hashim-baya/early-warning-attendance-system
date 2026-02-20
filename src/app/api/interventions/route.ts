import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

const interventionSchema = z.object({
  studentId: z.string(),
  caseId: z.string().optional(),
  type: z.enum(["PHONE_CALL", "COUNSELING", "PARENT_MEETING", "HOME_VISIT", "REFERRAL"]),
  actorUserId: z.string(),
  notes: z.string().min(3),
  outcome: z.string().optional(),
  followUpDate: z.string().datetime().optional()
});

export async function POST(request: Request) {
  const payload = interventionSchema.parse(await request.json());

  const intervention = await db.intervention.create({
    data: {
      studentId: payload.studentId,
      caseId: payload.caseId,
      type: payload.type,
      actorUserId: payload.actorUserId,
      notes: payload.notes,
      outcome: payload.outcome,
      actionDate: new Date(),
      followUpDate: payload.followUpDate ? new Date(payload.followUpDate) : null
    }
  });

  return NextResponse.json(intervention, { status: 201 });
}
