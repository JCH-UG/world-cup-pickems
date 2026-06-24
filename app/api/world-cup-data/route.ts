import { NextResponse } from "next/server";
import { getWorldCupDataServer } from "@/lib/worldCupDataSource";

export const revalidate = 300;
export const dynamic = "force-dynamic";

export async function GET() {
  const data = await getWorldCupDataServer();
  return NextResponse.json(data);
}
