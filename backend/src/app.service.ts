import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

export interface RawData {
  resultTime: Date;
  enodebId: string;
  cellId: string;
  availDur: number;
}

@Injectable()
export class AppService {
  constructor(@InjectModel('RawData') private rawDataModel: Model<RawData>) {}

  // ✅ Tambahkan method ini
  async getAll(): Promise<RawData[]> {
    return this.rawDataModel.find().lean();
  }
}
