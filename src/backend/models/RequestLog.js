import mongoose from "mongoose";

const RequestLogSchema = new mongoose.Schema(
  {
    method: { type: String, required: true },
    path: { type: String, required: true },
    body: { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: true }
);

export const RequestLog = mongoose.model("RequestLog", RequestLogSchema);

