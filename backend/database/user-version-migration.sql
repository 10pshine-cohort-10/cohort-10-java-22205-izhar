
IF OBJECT_ID('dbo.users', 'U') IS NULL
BEGIN
    THROW 50001, 'The users table does not exist.', 1;
END;
GO

IF COL_LENGTH('dbo.users', 'version') IS NULL
BEGIN
    ALTER TABLE dbo.users
    ADD version BIGINT NOT NULL
        CONSTRAINT DF_users_version DEFAULT (0);
END;
GO
