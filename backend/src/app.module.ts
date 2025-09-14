import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { Schema } from 'mongoose';

const RawDataSchema = new Schema({
  resultTime: Date,
  enodebId: String,
  cellId: String,
  availDur: Number,
});
RawDataSchema.index(
  { resultTime: 1, enodebId: 1, cellId: 1 },
  { unique: true },
);

@Module({
  imports: [
    MongooseModule.forRoot(
      process.env.MONGO_URL || 'mongodb://localhost:27017/test',
    ),
    MongooseModule.forFeature([{ name: 'RawData', schema: RawDataSchema }]),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
