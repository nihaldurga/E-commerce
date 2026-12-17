import { NextResponse } from "next/server";
import { currentUser, publicUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await currentUser();
    return NextResponse.json({ user: user ? publicUser(user) : null });
  } catch (error) {
    return NextResponse.json({ error: error.message || "Could not read your session." }, { status: 500 });
  }
}
