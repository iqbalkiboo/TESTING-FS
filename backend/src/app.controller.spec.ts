import {
  Controller,
  Post,
  Get,
  Query,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as csv from 'csv-parser';
import * as fs from 'fs';

interface RawData {
  resultTime: Date;
  enodebId: string;
  cellId: string;
  availDur: number;
}

@Controller()
export class AppController {
  constructor(@InjectModel('RawData') private rawDataModel: Model<RawData>) {}

  /** ========== POST /upload ========== */
  @Post('upload')
  @UseInterceptors(FileInterceptor('files', { dest: './uploads' }))
  async uploadFile(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('File CSV wajib diupload');

    const results: RawData[] = [];

    await new Promise<void>((resolve, reject) => {
      fs.createReadStream(file.path)
        .pipe(csv())
        .on('data', (row) => {
          try {
            const objectName = row['Object Name'] || '';
            const enodebMatch = objectName.match(/eNodeB ID=(\d+)/);
            const cellMatch = objectName.match(/Local Cell ID=(\d+)/);

            const enodebId = enodebMatch ? enodebMatch[1] : '';
            const cellId = cellMatch ? cellMatch[1] : '';
            const resultTime = new Date(row['Result Time']);
            const availDur = parseInt(row['L.Cell.Avail.Dur'], 10) || 0;

            if (enodebId && cellId && !isNaN(resultTime.getTime())) {
              results.push({ resultTime, enodebId, cellId, availDur });
            }
          } catch (err) {
            console.error('Row parse error:', err);
          }
        })
        .on('end', resolve)
        .on('error', reject);
    });

    // Insert unik: upsert berdasarkan resultTime+enodebId+cellId
    for (const r of results) {
      await this.rawDataModel.updateOne(
        { resultTime: r.resultTime, enodebId: r.enodebId, cellId: r.cellId },
        { $setOnInsert: r },
        { upsert: true },
      );
    }

    fs.unlinkSync(file.path); // hapus file upload sementara
    return { message: 'Upload selesai', inserted: results.length };
  }

  /** ========== GET /graph ========== */
  @Get('graph')
  async getGraph(
    @Query('enodebId') enodebId: string,
    @Query('cellId') cellId: string,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    if (!enodebId || !cellId || !startDate || !endDate) {
      throw new BadRequestException(
        'enodebId, cellId, startDate, endDate wajib diisi',
      );
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    const data = await this.rawDataModel
      .find({
        enodebId,
        cellId,
        resultTime: { $gte: start, $lte: end },
      })
      .lean();

    return data.map((d) => ({
      resultTime: d.resultTime,
      availability: (d.availDur / 900) * 100,
    }));
  }
}
