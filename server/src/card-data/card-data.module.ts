import { Module } from '@nestjs/common';
import { HealingCatModule } from '../healing-cat/healing-cat.module';
import { CardDataController } from './card-data.controller';
import { CardDataService } from './card-data.service';

@Module({
  imports: [HealingCatModule],
  controllers: [CardDataController],
  providers: [CardDataService],
  exports: [CardDataService],
})
export class CardDataModule {}
