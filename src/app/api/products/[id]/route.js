import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import { currentUser } from "@/lib/auth";
import { validateProduct } from "@/lib/validation";

export const dynamic = "force-dynamic";

async function productId(context) {
  const { id } = await context.params;
  return mongoose.isValidObjectId(id) ? id : null;
}

export async function GET(request, context) {
  try {
    await connectDB();

    const id = await productId(context);
    if (!id) return NextResponse.json({ error: "Product not found" }, { status: 404 });

    const product = await Product.findById(id);

    if (!product) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(product);
  } catch (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(request, context) {
  try {
    const user = await currentUser();
    if (user?.role !== "admin") {
      return NextResponse.json({ error: "Admin access is required." }, { status: 403 });
    }
    await connectDB();
    const id = await productId(context);
    if (!id) return NextResponse.json({ error: "Product not found" }, { status: 404 });
    const body = await request.json();
    const { value, errors } = validateProduct(body);
    if (Object.keys(errors).length) {
      return NextResponse.json({ error: "Please correct the highlighted fields.", errors }, { status: 422 });
    }
    const product = await Product.findByIdAndUpdate(id, value, { new: true, runValidators: true });
    if (!product) return NextResponse.json({ error: "Product not found" }, { status: 404 });

    return NextResponse.json(product);
  } catch (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(request, context) {
  try {
    const user = await currentUser();
    if (user?.role !== "admin") {
      return NextResponse.json({ error: "Admin access is required." }, { status: 403 });
    }
    await connectDB();
    const id = await productId(context);
    if (!id) return NextResponse.json({ error: "Product not found" }, { status: 404 });
    const product = await Product.findByIdAndDelete(id);
    if (!product) return NextResponse.json({ error: "Product not found" }, { status: 404 });

    return NextResponse.json({
      message: "Product deleted",
    });
  } catch (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
