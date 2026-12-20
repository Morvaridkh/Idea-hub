
import 'dotenv/config';

import path from 'node:path';
import type { PoolClient } from 'pg';
import { runner } from 'node-pg-migrate';

import { PostgresPoolFactory } from '../src/database/database-pool.factory';

async function runMigrations(): Promise<void> {
    const poolFactory = new PostgresPoolFactory();

    const pool = poolFactory.getPool();
    let client: PoolClient | undefined;

    try {
        client = await pool.connect();

        const results = await runner({
            dbClient: client,
            migrationsTable: 'pgmigrations',
            dir: path.resolve(process.cwd(), 'database/migrations'),
            direction: 'up',
            log: (message) => console.log(message),
        });

        console.info(
            results.length === 0
                ? 'Database is up to date.'
                : `${results.length} migration(s) completed.`,
        );
    } finally {
        client?.release();
        await poolFactory.closeAll();
    }
}

runMigrations().catch((error: unknown) => {
    console.error('Migration failed:', error);
    process.exitCode = 1;
});
