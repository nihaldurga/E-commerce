import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import { currentUser } from "@/lib/auth";
import { validateProduct } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectDB();

    const products = await Product.find().sort({ createdAt: -1 }).lean();

    return NextResponse.json(products);
  } catch (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const user = await currentUser();
    if (user?.role !== "admin") {
      return NextResponse.json({ error: "Admin access is required." }, { status: 403 });
    }

    await connectDB();
    const body = await request.json();
    const { value, errors } = validateProduct(body);
    if (Object.keys(errors).length) {
      return NextResponse.json({ error: "Please correct the highlighted fields.", errors }, { status: 422 });
    }

    const product = await Product.create(value);

    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
