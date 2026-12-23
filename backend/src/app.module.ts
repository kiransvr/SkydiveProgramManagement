import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module.js';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ProgramsModule } from './programs/programs.module.js';
import { ParticipantsModule } from './participants/participants.module.js';
import { ProgramRegistrationsModule } from './program-registrations/program-registrations.module.js';
import { ProgrammeLogisticsModule } from './programme-logistics/programme-logistics.module.js';
import { ProgrammeAgendaModule } from './programme-agenda/programme-agenda.module.js';
import { UsersModule } from './users/users.module.js';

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
    ProgramRegistrationsModule,
    ProgrammeLogisticsModule,
    ProgrammeAgendaModule,
    UsersModule,
AuthModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}