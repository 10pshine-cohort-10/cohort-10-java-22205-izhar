
-- Add normalized computed columns if they do not already exist.
-- These columns keep database uniqueness consistent with application normalization.

IF COL_LENGTH('dbo.users', 'normalized_email') IS NULL
BEGIN
    ALTER TABLE dbo.users
    ADD normalized_email AS
        LOWER(LTRIM(RTRIM(email))) PERSISTED;
END;
GO

IF COL_LENGTH('dbo.users', 'normalized_phone') IS NULL
BEGIN
    ALTER TABLE dbo.users
    ADD normalized_phone AS
        LTRIM(RTRIM(phone)) PERSISTED;
END;
GO

-- Enforce unique normalized email addresses.
-- NULL values are excluded so phone-only registrations remain valid.

IF NOT EXISTS (
    SELECT 1
    FROM sys.indexes
    WHERE name = 'UX_users_normalized_email'
      AND object_id = OBJECT_ID('dbo.users')
)
BEGIN
    CREATE UNIQUE INDEX UX_users_normalized_email
    ON dbo.users (normalized_email)
    WHERE email IS NOT NULL;
END;
GO

-- Enforce unique normalized phone numbers.
-- NULL values are excluded so email-only registrations remain valid.

IF NOT EXISTS (
    SELECT 1
    FROM sys.indexes
    WHERE name = 'UX_users_normalized_phone'
      AND object_id = OBJECT_ID('dbo.users')
)
BEGIN
    CREATE UNIQUE INDEX UX_users_normalized_phone
    ON dbo.users (normalized_phone)
    WHERE phone IS NOT NULL;
END;
GO
