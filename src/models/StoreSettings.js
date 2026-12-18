import mongoose from "mongoose";

const StoreSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: "store" },
    upiQrImage: { type: String, default: "" },
    upiId: { type: String, default: "" },
    instructions: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.models.StoreSettings || mongoose.model("StoreSettings", StoreSettingsSchema);
