import type {
    QueryResult,
    QueryResultRow,
    QueryConfig,
} from 'pg';

export type DatabaseQueryResult<
    Row extends QueryResultRow = QueryResultRow,
> = QueryResult<Row>;

export type DatabaseQueryConfig = QueryConfig;