-- WhatsApp Business accounts connected through Meta-hosted Embedded Signup.
-- A row can come from the signup redirect, Meta's webhook, or both.
CREATE TABLE IF NOT EXISTS whatsapp_accounts (
    waba_id VARCHAR(32) PRIMARY KEY,
    owner_business_id VARCHAR(32),
    phone_numbers JSONB NOT NULL DEFAULT '[]',
    subscribed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
