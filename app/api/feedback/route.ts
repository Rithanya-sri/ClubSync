import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const eventId = searchParams.get("eventId") || "";

  const feedbacks = await prisma.feedback.findMany({
    where: eventId ? { eventId: Number(eventId) } : {},
    include: { event: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(feedbacks);
}

export async function POST(req: Request) {
  const data = await req.json();
  const feedback = await prisma.feedback.create({
    data: {
      eventId: Number(data.eventId),
      rating: Number(data.rating),
      comments: data.comments,
    },
    include: { event: { select: { name: true } } },
  });
  return NextResponse.json(feedback, { status: 201 });
}
