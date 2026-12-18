import { ORDER_STATUSES, PAYMENT_METHODS, PAYMENT_STATUSES, PRODUCT_CATEGORIES } from "@/lib/constants";

const MAX_IMAGE_BYTES = 3 * 1024 * 1024;

const text = (value) => (typeof value === "string" ? value.trim() : "");

export function validateImageUrl(value) {
  const imageUrl = text(value);
  if (!imageUrl) return { value: "" };

  if (imageUrl.startsWith("data:image/")) {
    if (!/^data:image\/(png|jpe?g|webp|gif);base64,/i.test(imageUrl)) {
      return { error: "Upload a PNG, JPEG, WebP, or GIF image." };
    }
    const base64 = imageUrl.split(",")[1] || "";
    if (Math.ceil((base64.length * 3) / 4) > MAX_IMAGE_BYTES) {
      return { error: "Image must be 3 MB or smaller." };
    }
    return { value: imageUrl };
  }

  try {
    const url = new URL(imageUrl);
    if (!["https:", "http:"].includes(url.protocol)) throw new Error();
    return { value: url.toString() };
  } catch {
    return { error: "Enter a valid image URL or upload an image file." };
  }
}

export function validateProduct(input) {
  const value = {
    name: text(input.name),
    category: text(input.category),
    brand: text(input.brand),
    price: Number(input.price),
    stock: Number(input.stock),
    unit: text(input.unit) || "piece",
    description: text(input.description),
    isAvailable: input.isAvailable !== false && input.isAvailable !== "false",
    featured: input.featured === true || input.featured === "true",
  };
  const errors = {};

  if (!value.name || value.name.length > 140) errors.name = "Enter a product name (up to 140 characters).";
  if (!PRODUCT_CATEGORIES.includes(value.category)) errors.category = "Choose a valid product category.";
  if (!Number.isFinite(value.price) || value.price < 0) errors.price = "Enter a valid non-negative price.";
  if (!Number.isInteger(value.stock) || value.stock < 0) errors.stock = "Stock must be a whole number of zero or more.";
  if (value.unit.length > 40) errors.unit = "Unit is too long.";
  if (value.description.length > 3000) errors.description = "Description is too long.";

  const image = validateImageUrl(input.imageUrl);
  if (image.error) errors.imageUrl = image.error;
  value.imageUrl = image.value || "";

  return { value, errors };
}

export function validateCredentials(input, isRegistration = false) {
  const value = { email: text(input.email).toLowerCase(), password: typeof input.password === "string" ? input.password : "", name: text(input.name) };
  const errors = {};
  if (!/^\S+@\S+\.\S+$/.test(value.email)) errors.email = "Enter a valid email address.";
  if (value.password.length < 8) errors.password = "Password must be at least 8 characters.";
  if (isRegistration && (!value.name || value.name.length > 100)) errors.name = "Enter your name.";
  return { value, errors };
}

export function validateShipping(input) {
  const value = {
    name: text(input.name),
    phone: text(input.phone),
    street: text(input.street),
    city: text(input.city),
    pincode: text(input.pincode),
    notes: text(input.notes),
  };
  const errors = {};
  for (const key of ["name", "phone", "street", "city", "pincode"]) {
    if (!value[key]) errors[key] = "This field is required.";
  }
  if (value.phone && !/^[0-9+\-()\s]{7,20}$/.test(value.phone)) errors.phone = "Enter a valid phone number.";
  if (value.pincode && !/^[A-Za-z0-9\-\s]{4,12}$/.test(value.pincode)) errors.pincode = "Enter a valid pincode.";
  if (value.notes.length > 500) errors.notes = "Notes are too long.";
  return { value, errors };
}

export function validatePayment(input) {
  const value = {
    method: text(input.method),
    payerName: text(input.payerName),
    reference: text(input.reference),
  };
  const errors = {};
  if (!PAYMENT_METHODS.includes(value.method)) errors.method = "Choose Cash on Delivery or QR payment.";
  if (value.payerName.length > 100) errors.payerName = "Payer name is too long.";
  if (value.reference.length > 120) errors.reference = "Payment reference is too long.";
  const receipt = validateImageUrl(input.receiptImage);
  if (receipt.error) errors.receiptImage = receipt.error;
  value.receiptImage = receipt.value || "";
  return { value, errors };
}

export function validatePaymentSettings(input) {
  const value = { upiId: text(input.upiId), instructions: text(input.instructions) };
  const errors = {};
  if (value.upiId.length > 120) errors.upiId = "UPI ID is too long.";
  if (value.instructions.length > 500) errors.instructions = "Instructions are too long.";
  const image = validateImageUrl(input.upiQrImage);
  if (image.error) errors.upiQrImage = image.error;
  value.upiQrImage = image.value || "";
  return { value, errors };
}

export function isOrderStatus(value) {
  return ORDER_STATUSES.includes(value);
}

export function isPaymentStatus(value) {
  return PAYMENT_STATUSES.includes(value);
}
