import { Schema, model, Document, Types } from "mongoose";

export interface ICollection extends Document {
  userId: Types.ObjectId;
  clientGeneratedId?: string;
  name: string;
  description: string;
  folders: Array<{
    id: string;
    name: string;
    description: string;
    requests: Array<Record<string, unknown>>;
  }>;
  requests: Array<Record<string, unknown>>;
  createdAt: Date;
  updatedAt: Date;
}

const CollectionSchema = new Schema<ICollection>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    clientGeneratedId: {
      type: String,
      default: "",
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
    },
    folders: {
      type: Schema.Types.Mixed,
      default: [],
    },
    requests: {
      type: Schema.Types.Mixed,
      default: [],
    },
  },
  {
    timestamps: true,
  },
);

export const Collection = model<ICollection>("Collection", CollectionSchema);
