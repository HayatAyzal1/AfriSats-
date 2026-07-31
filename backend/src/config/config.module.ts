import { Module } from '@nestjs/common';
import { ConfigModule as NestConfigModule } from '@nestjs/config';
import * as Joi from 'joi';

@Module({
  imports: [
    NestConfigModule.forRoot({
      isGlobal: true,
      validationSchema: Joi.object({
        DATABASE_URL: Joi.string().required(),
        JWT_SECRET: Joi.string().required().min(16),
        LNBITS_URL: Joi.string().uri().required(),
        LNBITS_INVOICE_KEY: Joi.string().required(),
        LNBITS_ADMIN_KEY: Joi.string().optional(),
        PORT: Joi.number().default(4000),
        FRONTEND_URL: Joi.string().uri().optional(),
      }),
    }),
  ],
  exports: [NestConfigModule],
})
export class ConfigModule {}
