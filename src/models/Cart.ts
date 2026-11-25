import mongoose, { Document, Model, Schema } from "mongoose";

export interface ICartItemDoc {
  product: mongoose.Types.ObjectId;
  variant: string;
  quantity: number;
}

export interface ICart {
  user: mongoose.Types.ObjectId;
  items: ICartItemDoc[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ICartDocument extends ICart, Document {}

const cartItemSchema = new Schema<ICartItemDoc>(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    variant: {
      type: String,
      default: "Standard",
      trim: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  { _id: false }
);

const cartSchema = new Schema<ICartDocument>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    items: {
      type: [cartItemSchema],
      default: [],
    },
  },
  { timestamps: true }
);

const Cart: Model<ICartDocument> =
  mongoose.models.Cart || mongoose.model<ICartDocument>("Cart", cartSchema);

export default Cart;
