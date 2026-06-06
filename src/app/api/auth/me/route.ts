import { NextResponse } from "next/server";
import { getSesion } from "@/lib/auth";

// GET /api/auth/me  -> sesion actual (o null)
export async function GET() {
  const sesion = await getSesion();
  return NextResponse.json({ usuario: sesion });
}
