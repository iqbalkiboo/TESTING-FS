import { Schema } from 'mongoose';

export const RawDataSchema = new Schema(
  {
    resultTime: Date,
    enodebId: String,
    cellId: String,
    availDur: Number,
  },
  { collection: 'raw_data' },
);

RawDataSchema.index(
  { resultTime: 1, enodebId: 1, cellId: 1 },
  { unique: true },
);
