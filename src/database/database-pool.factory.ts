import { Pool, type PoolConfig } from 'pg';

export type PostgresConnectionIdentity = 'default';

type Environment = Readonly<Record<string, string | undefined>>;

export class PostgresPoolFactory {
    private readonly pools = new Map<PostgresConnectionIdentity, Pool>();

    constructor(
        private readonly environment: Environment = process.env,
    ) {}

    getPool(identity: PostgresConnectionIdentity = 'default'): Pool {
        const existingPool = this.pools.get(identity);

        if (existingPool) {
            return existingPool;
        }

        const pool = new Pool(this.readConfiguration());
        this.pools.set(identity, pool);

        return pool;
    }

    hasPool(identity: PostgresConnectionIdentity = 'default'): boolean {
        return this.pools.has(identity);
    }

    async closePool(
        identity: PostgresConnectionIdentity = 'default',
    ): Promise<boolean> {
        const pool = this.pools.get(identity);

        if (!pool) {
            return false;
        }

        this.pools.delete(identity);
        await pool.end();

        return true;
    }

    async closeAll(): Promise<void> {
        const pools = [...this.pools.values()];

        this.pools.clear();

        await Promise.all(pools.map((pool) => pool.end()));
    }

    private readConfiguration(): PoolConfig {
        return {
            host: this.readRequired('DB_HOST'),
            port: this.readInteger('DB_PORT', 5432, 1, 65535),
            database: this.readRequired('DB_DATABASE'),
            user: this.readRequired('DB_USERNAME'),
            password: this.readRequired('DB_PASSWORD', true),

            max: this.readInteger('DB_MAX_CONNECTIONS', 10, 1),
            min: this.readInteger('DB_MIN_CONNECTIONS', 0, 0),

            idleTimeoutMillis: this.readInteger(
                'DB_IDLE_TIMEOUT_MS',
                10000,
                0,
            ),

            connectionTimeoutMillis: this.readInteger(
                'DB_CONNECTION_TIMEOUT_MS',
                5000,
                0,
            ),
        };
    }

    private readRequired(
        name: string,
        preserveWhitespace = false,
    ): string {
        const rawValue = this.environment[name];

        if (rawValue === undefined || rawValue.length === 0) {
            throw new Error(`Missing required environment variable: ${name}`);
        }

        const value = rawValue.trim();

        if (!preserveWhitespace && value.length === 0) {
            throw new Error(`Missing required environment variable: ${name}`);
        }

        return preserveWhitespace ? rawValue : value;
    }

    private readInteger(
        name: string,
        fallback: number,
        minimum: number,
        maximum?: number,
    ): number {
        const rawValue = this.environment[name];

        if (rawValue === undefined || rawValue.trim() === '') {
            return fallback;
        }

        const value = Number(rawValue);

        if (
            !Number.isInteger(value) ||
            value < minimum ||
            (maximum !== undefined && value > maximum)
        ) {
            throw new Error(`${name} has an invalid integer value`);
        }

        return value;
    }
}
