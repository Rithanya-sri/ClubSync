import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "";
  const clubId = searchParams.get("clubId") || "";
  const dept = searchParams.get("department") || "";

  const members = await prisma.member.findMany({
    where: {
      AND: [
        q ? { name: { contains: q } } : {},
        clubId ? { clubId: Number(clubId) } : {},
        dept ? { department: { contains: dept } } : {},
      ],
    },
    include: { club: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(members);
}

export async function POST(req: Request) {
  const data = await req.json();
  const member = await prisma.member.create({
    data: { ...data, clubId: Number(data.clubId), year: Number(data.year) },
    include: { club: { select: { name: true } } },
  });
  return NextResponse.json(member, { status: 201 });
}
