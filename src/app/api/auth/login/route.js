import { NextResponse } from "next/server";
import { createSessionToken, ensureConfiguredAdmin, publicUser, sessionCookie, verifyPassword } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { validateCredentials } from "@/lib/validation";

export async function POST(request) {
  try {
    const { value, errors } = validateCredentials(await request.json());
    if (Object.keys(errors).length) return NextResponse.json({ error: "Please correct the form.", errors }, { status: 422 });

    await ensureConfiguredAdmin();
    await connectDB();
    const user = await User.findOne({ email: value.email }).select("+passwordHash");
    if (!user || !verifyPassword(value.password, user.passwordHash)) {
      return NextResponse.json({ error: "Incorrect email or password." }, { status: 401 });
    }

    const response = NextResponse.json({ user: publicUser(user) });
    const cookie = sessionCookie(createSessionToken(user));
    response.cookies.set(cookie.name, cookie.value, cookie.options);
    return response;
  } catch (error) {
    return NextResponse.json({ error: error.message || "Could not sign in." }, { status: 500 });
  }
}
