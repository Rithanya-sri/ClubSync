import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const eventId = searchParams.get("eventId") || "";
  const category = searchParams.get("category") || "";

  const expenses = await prisma.expense.findMany({
    where: {
      AND: [
        eventId ? { eventId: Number(eventId) } : {},
        category ? { category } : {},
      ],
    },
    include: { event: { select: { name: true } } },
    orderBy: { date: "desc" },
  });
  return NextResponse.json(expenses);
}

export async function POST(req: Request) {
  const data = await req.json();
  const expense = await prisma.expense.create({
    data: {
      eventId: Number(data.eventId),
      category: data.category,
      amount: Number(data.amount),
      description: data.description,
      date: data.date ? new Date(data.date) : new Date(),
    },
    include: { event: { select: { name: true } } },
  });
  return NextResponse.json(expense, { status: 201 });
}
