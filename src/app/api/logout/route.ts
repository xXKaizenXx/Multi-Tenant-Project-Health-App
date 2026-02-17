import { deleteSession } from "@/lib/auth/session";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  await deleteSession();
  const url = new URL(request.url);
  return NextResponse.redirect(new URL("/", url.origin));
}
