import { Schema, model } from "mongoose";

/** Model de exemplo: um documento por servidor. */
export interface IGuild {
  guildId: string;
  createdAt: Date;
  updatedAt: Date;
}

const schema = new Schema<IGuild>(
  {
    guildId: { type: String, required: true, unique: true },
  },
  { timestamps: true },
);

export default model<IGuild>("guild", schema);
