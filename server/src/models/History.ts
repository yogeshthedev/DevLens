import { Schema, model, Document, Types } from "mongoose";

export interface IHistory extends Document {
  userId: Types.ObjectId;
  clientGeneratedId?: string;
  request: Record<string, unknown>;
  status: number;
  statusText: string;
  duration: number;
  size: number;
  isStarred: boolean;
  executedAt: string;
  createdAt: Date;
}

const HistorySchema = new Schema<IHistory>(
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
    request: {
      type: Schema.Types.Mixed,
      required: true,
    },
    status: {
      type: Number,
      required: true,
    },
    statusText: {
      type: String,
      default: "",
    },
    duration: {
      type: Number,
      default: 0,
    },
    size: {
      type: Number,
      default: 0,
    },
    isStarred: {
      type: Boolean,
      default: false,
    },
    executedAt: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

export const History = model<IHistory>("History", HistorySchema);
