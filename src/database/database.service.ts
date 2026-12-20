import {
    Injectable,
    OnModuleDestroy,
    OnModuleInit,
} from '@nestjs/common';
import type { Pool, QueryResultRow } from 'pg';

import { PostgresPoolFactory } from './database-pool.factory';
import type {
    DatabaseQueryConfig,
    DatabaseQueryResult,
} from './database.types';

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
    private pool!: Pool;

    constructor(
        private readonly postgresPoolFactory: PostgresPoolFactory,
    ) {}

    onModuleInit(): void {
        this.pool = this.postgresPoolFactory.getPool();
    }

    async onModuleDestroy(): Promise<void> {
        await this.postgresPoolFactory.closeAll();
    }

    async query<Row extends QueryResultRow = QueryResultRow>(
        queryTextOrConfig: string | DatabaseQueryConfig,
        values?: unknown[],
    ): Promise<DatabaseQueryResult<Row>> {
        return this.pool.query<Row>(queryTextOrConfig as never, values);
    }
    //checking
    async checkConnection(): Promise<boolean> {
        try {
            await this.pool.query('SELECT 1');
            return true;
        } catch (error) {
            return false;
        }
    }

}