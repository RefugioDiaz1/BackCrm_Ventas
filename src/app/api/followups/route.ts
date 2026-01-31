import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { FollowUpStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { authenticate } from "@/lib/auth";

const createFollowUpSchema = z.object({
  clientId: z.string().cuid(),
  date: z.string().transform(val => new Date(val)),
  notes: z.string().min(1),
  status: z.nativeEnum(FollowUpStatus).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const user = await authenticate(request);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const data = createFollowUpSchema.parse(body);

    // Ensure client belongs to user
    const client = await prisma.client.findUnique({
      where: { id: data.clientId, userId: user.userId },
    });
    if (!client) return NextResponse.json({ error: "Client not found" }, { status: 404 });

    const followUp = await prisma.followUp.create({ data });

    return NextResponse.json(followUp, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
