import mongoose, { Document, Model, Schema } from "mongoose";

export interface IRevenueEntry {
  order: mongoose.Types.ObjectId;
  type: "SALE" | "REFUND";
  amount: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IRevenueEntryDocument extends IRevenueEntry, Document {}

const revenueEntrySchema = new Schema<IRevenueEntryDocument>(
  {
    order: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["SALE", "REFUND"],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true }
);

revenueEntrySchema.index({ createdAt: 1 });

const RevenueEntry: Model<IRevenueEntryDocument> =
  mongoose.models.RevenueEntry ||
  mongoose.model<IRevenueEntryDocument>("RevenueEntry", revenueEntrySchema);

export default RevenueEntry;
