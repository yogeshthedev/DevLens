import { Schema, model, Document, Types } from "mongoose";

export interface IEnvironment extends Document {
  userId: Types.ObjectId;
  clientGeneratedId?: string;
  name: string;
  variables: Array<{
    id: string;
    key: string;
    value: string;
    enabled: boolean;
    isSecret: boolean;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const EnvironmentSchema = new Schema<IEnvironment>(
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
    variables: {
      type: Schema.Types.Mixed, // Using Mixed type to allow flexibility in the structure of variables eg. array of objects with id, key, value, enabled, isSecret
      default: [],
    },
  },
  {
    timestamps: true,
  },
);

export const Environment = model<IEnvironment>(
  "Environment",
  EnvironmentSchema,
);
