import { Module } from '@nestjs/common';
import { HealingCatController } from './healing-cat.controller';
import { HealingCatService } from './healing-cat.service';

@Module({
  controllers: [HealingCatController],
  providers: [HealingCatService],
  exports: [HealingCatService],
})
export class HealingCatModule {}
