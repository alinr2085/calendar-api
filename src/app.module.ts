import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HealthController } from './health.controller';
import { EventsModule } from './events/events.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST', 'localhost'),
        port: Number(config.get<string>('DB_PORT', '5432')),
        username: config.get<string>('DB_USER', 'calendar'),
        password: config.get<string>('DB_PASSWORD', 'calendar'),
        database: config.get<string>('DB_NAME', 'calendar'),
        autoLoadEntities: true,
        // Schema is owned by TypeORM migrations in production; synchronize is
        // convenient for this assignment and controlled by env.
        synchronize: config.get<string>('DB_SYNCHRONIZE', 'true') === 'true',
        logging: config.get<string>('DB_LOGGING', 'false') === 'true',
      }),
    }),
    EventsModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
