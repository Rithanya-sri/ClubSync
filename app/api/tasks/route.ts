import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const eventId = searchParams.get("eventId") || "";
  const status = searchParams.get("status") || "";

  const tasks = await prisma.task.findMany({
    where: {
      AND: [
        eventId ? { eventId: Number(eventId) } : {},
        status ? { status } : {},
      ],
    },
    include: { event: { select: { name: true } } },
    orderBy: { deadline: "asc" },
  });
  return NextResponse.json(tasks);
}

export async function POST(req: Request) {
  const data = await req.json();
  const task = await prisma.task.create({
    data: {
      name: data.name,
      eventId: Number(data.eventId),
      assignedTo: data.assignedTo,
      deadline: new Date(data.deadline),
      status: data.status || "Pending",
    },
    include: { event: { select: { name: true } } },
  });
  return NextResponse.json(task, { status: 201 });
}
