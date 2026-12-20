import { Global, Module } from '@nestjs/common';
import { DatabaseService } from './database.service';
import { PostgresPoolFactory } from './database-pool.factory';

@Global()
@Module({
    providers: [PostgresPoolFactory, DatabaseService],
    exports: [DatabaseService],
})
export class DatabaseModule {}