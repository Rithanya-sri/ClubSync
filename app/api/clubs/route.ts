import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "";
  const dept = searchParams.get("department") || "";
  const clubs = await prisma.club.findMany({
    where: {
      AND: [
        q ? { name: { contains: q } } : {},
        dept ? { department: { contains: dept } } : {},
      ],
    },
    include: { _count: { select: { members: true, events: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(clubs);
}

export async function POST(req: Request) {
  const data = await req.json();
  const club = await prisma.club.create({ data });
  return NextResponse.json(club, { status: 201 });
}
