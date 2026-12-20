
-- Up Migration

CREATE TABLE  IF NOT EXISTS otp_verifications (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

        phone_number VARCHAR(20) NOT NULL,
        purpose VARCHAR(20) NOT NULL
            CHECK (purpose IN ('registration', 'login')),
        code_hash VARCHAR(255) NOT NULL,

        expires_at TIMESTAMPTZ NOT NULL,

        attempts INTEGER NOT NULL DEFAULT 0
            CHECK (attempts BETWEEN 0 AND 5),

        consumed_at TIMESTAMPTZ,

        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

        CONSTRAINT otp_expiration_check
            CHECK (expires_at > created_at)
);

CREATE INDEX idx_otp_phone_purpose ON otp_verifications (phone_number, purpose, created_at DESC);

-- Down Migration

DROP TABLE otp_verifications;
