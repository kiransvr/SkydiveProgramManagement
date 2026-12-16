
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ProgramsModule } from './programs/programs.module.js';
import { ParticipantsModule } from './participants/participants.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '../.env',
    }),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres' as const,
        host: configService.get<string>('DB_HOST') ?? 'localhost',
        port: Number(configService.get('DB_PORT') ?? 5432),
        username: 'skydive_app',
        password: configService.getOrThrow<string>('POSTGRES_PASSWORD'),
        database: 'skydive_spms',
        autoLoadEntities: true,
        synchronize: true,
      }),
    }),

    ProgramsModule,
    ParticipantsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
