
### Database Setup

#### Required Environment Variables

Configure these environment variables before starting the backend:

- `DB_PASSWORD`: Password for the SQL Server database user.
- `JWT_SECRET`: A Base64-encoded secret that decodes to at least 32 bytes. Generate a secure value using:

```powershell
$bytes = New-Object byte[] 32
[System.Security.Cryptography.RandomNumberGenerator]::Fill($bytes)
[Convert]::ToBase64String($bytes)
```

Keep the generated secret private.

#### First-Time Setup with an Empty Database

For a completely new, empty `ContactManagementDB` database:

1. Configure the database connection and required environment variables.
2. From the repository root, enter the backend directory using `cd backend`.
3. Start the backend using `.\gradlew.bat bootRun`.
4. Hibernate creates the `users` table. The application may stop because the required unique indexes have not yet been created. This initial verifier failure is expected.
5. Open SSMS and select `ContactManagementDB`.
6. Run `backend/database/user-version-migration.sql`.
7. Run `backend/database/user-unique-indexes.sql`.
8. Start the backend again from the `backend` directory using `.\gradlew.bat bootRun`.

The second startup should pass database index verification.

#### Existing Database Setup

If `dbo.users` already exists, run both migration scripts in SSMS, in this order, before the first application startup:

1. `backend/database/user-version-migration.sql`
2. `backend/database/user-unique-indexes.sql`

If the database contains other tables but `dbo.users` does not exist, follow the **First-Time Setup with an Empty Database** sequence instead. Start the backend once to let Hibernate create `dbo.users`, then run both scripts and restart the backend.
