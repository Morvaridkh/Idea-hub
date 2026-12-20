import type { QueryResultRow } from 'pg';

// PostgreSQL users table row
export interface UserRow extends QueryResultRow {
    id: string;
    phone: string;
    email: string | null;
    password_hash: string | null;

    is_phone_verified: boolean;
    is_email_verified: boolean;

    created_at: Date;
    updated_at: Date;
}

// Data required to create a user
export interface CreateUserData {
    phone: string;
    email?: string | null;
    passwordHash?: string | null;
}
