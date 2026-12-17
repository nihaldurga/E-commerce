import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Order from "@/models/Order";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await currentUser();
    if (user?.role !== "admin") return NextResponse.json({ error: "Admin access is required." }, { status: 403 });
    await connectDB();
    const orders = await Order.find().populate("user", "name email").sort({ createdAt: -1 }).lean();
    return NextResponse.json(orders);
  } catch (error) {
    return NextResponse.json({ error: error.message || "Could not load orders." }, { status: 500 });
  }
}
