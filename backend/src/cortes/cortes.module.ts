import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Corte } from './entities/corte.entity.js';
import { CortesService } from './cortes.service.js';
import { CortesController } from './cortes.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([Corte])],
  controllers: [CortesController],
  providers: [CortesService],
  exports: [CortesService],
})
export class CortesModule {}
