import { NextResponse } from "next/server";
import { createSessionToken, ensureConfiguredAdmin, hashPassword, publicUser, sessionCookie } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { validateCredentials } from "@/lib/validation";

export async function POST(request) {
  try {
    const { value, errors } = validateCredentials(await request.json(), true);
    if (Object.keys(errors).length) return NextResponse.json({ error: "Please correct the form.", errors }, { status: 422 });

    await ensureConfiguredAdmin();
    await connectDB();
    if (await User.exists({ email: value.email })) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }

    const user = await User.create({ name: value.name, email: value.email, passwordHash: hashPassword(value.password) });
    const response = NextResponse.json({ user: publicUser(user) }, { status: 201 });
    const cookie = sessionCookie(createSessionToken(user));
    response.cookies.set(cookie.name, cookie.value, cookie.options);
    return response;
  } catch (error) {
    return NextResponse.json({ error: error.message || "Could not create your account." }, { status: 500 });
  }
}
