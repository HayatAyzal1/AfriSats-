import { Module } from '@nestjs/common';
import { LightningService } from './lightning.service';
import { LnbitsProvider } from './providers/lnbits.provider';

@Module({
  providers: [
    LightningService,
    {
      provide: 'LIGHTNING_PROVIDER',
      useClass: LnbitsProvider,
    },
  ],
  exports: [LightningService],
})
export class LightningModule {}
