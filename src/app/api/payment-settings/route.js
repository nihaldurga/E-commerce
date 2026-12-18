import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import StoreSettings from "@/models/StoreSettings";
import { validatePaymentSettings } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectDB();
    const settings = await StoreSettings.findOne({ key: "store" }).lean();
    return NextResponse.json(settings || { upiQrImage: "", upiId: "", instructions: "" });
  } catch (error) {
    return NextResponse.json({ error: error.message || "Could not load payment settings." }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const user = await currentUser();
    if (user?.role !== "admin") return NextResponse.json({ error: "Admin access is required." }, { status: 403 });
    const { value, errors } = validatePaymentSettings(await request.json());
    if (Object.keys(errors).length) return NextResponse.json({ error: "Please correct the payment settings.", errors }, { status: 422 });
    await connectDB();
    const settings = await StoreSettings.findOneAndUpdate({ key: "store" }, { $set: value, $setOnInsert: { key: "store" } }, { new: true, upsert: true, runValidators: true });
    return NextResponse.json(settings);
  } catch (error) {
    return NextResponse.json({ error: error.message || "Could not save payment settings." }, { status: 500 });
  }
}
