import { Schema, model } from "mongoose";

export interface IMigration {
  _id: string;
  appliedAt: Date;
}

const schema = new Schema<IMigration>({
  _id: { type: String, required: true },
  appliedAt: { type: Date, required: true },
});

export default model<IMigration>("migration", schema);
