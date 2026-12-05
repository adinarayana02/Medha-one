import { NextResponse } from "next/server";

const DESKTOP_DOWNLOAD_URL =
  "https://github.com/medha-one/medha_one_desktop_app/releases/download/v1.0.0/Medha-one-Setup-1.0.0.exe";

export async function GET() {
  return NextResponse.redirect(DESKTOP_DOWNLOAD_URL, { status: 307 });
}
