import { NextResponse } from "next/server";
import { getSiteAppearanceSetup } from "@/app/(admin)/admin/site-settings/actions";

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({ ok: true, sidebar: [] });
}
