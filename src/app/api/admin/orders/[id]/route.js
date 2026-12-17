import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { currentUser } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Order from "@/models/Order";
import { isOrderStatus } from "@/lib/validation";

export async function PATCH(request, context) {
  try {
    const user = await currentUser();
    if (user?.role !== "admin") return NextResponse.json({ error: "Admin access is required." }, { status: 403 });
    const { id } = await context.params;
    if (!mongoose.isValidObjectId(id)) return NextResponse.json({ error: "Order not found." }, { status: 404 });
    const { status } = await request.json();
    if (!isOrderStatus(status)) return NextResponse.json({ error: "Choose a valid order status." }, { status: 422 });
    await connectDB();
    const order = await Order.findByIdAndUpdate(id, { status }, { new: true });
    if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
    return NextResponse.json(order);
  } catch (error) {
    return NextResponse.json({ error: error.message || "Could not update this order." }, { status: 500 });
  }
}
