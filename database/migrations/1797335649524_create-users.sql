-- Up Migration

CREATE TABLE IF NOT EXISTS users (
                                     id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

                                     phone VARCHAR(20) UNIQUE NOT NULL,
                                     email VARCHAR(255) UNIQUE,

                                     password_hash VARCHAR(255),

                                     is_phone_verified BOOLEAN NOT NULL DEFAULT FALSE,
                                     is_email_verified BOOLEAN NOT NULL DEFAULT FALSE,

                                     created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
                                     updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Down Migration
DROP TABLE users;