import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const data = await req.json();
  const task = await prisma.task.update({
    where: { id: Number(id) },
    data: {
      name: data.name,
      eventId: Number(data.eventId),
      assignedTo: data.assignedTo,
      deadline: new Date(data.deadline),
      status: data.status,
    },
  });
  return NextResponse.json(task);
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await prisma.task.delete({ where: { id: Number(id) } });
  return NextResponse.json({ success: true });
}
