
# Contact Management System

Java Full Stack Contact Management System developed for the 10Pearls SHINE Cohort 10 assignment.

## Technology Stack

- Java 17
- Spring Boot
- Spring Data JPA / Hibernate
- Spring Security and JWT
- SQL Server
- JUnit and Mockito
- React.js
- Gradle

## Backend Setup

1. Ensure SQL Server is running and the `ContactManagementDB` database exists.
2. Configure the database connection in `backend/src/main/resources/application.properties`.
3. Set the following environment variables:

   - `DB_PASSWORD`: Password for the SQL Server database user.
   - `JWT_SECRET`: A Base64-encoded secret that decodes to at least 32 bytes.

### Generate JWT Secret (Windows PowerShell 5.1)

Run the following command to generate a cryptographically secure JWT secret:

```powershell
$ErrorActionPreference = 'Stop'

$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()

try {
    $bytes = New-Object byte[] 32
    $rng.GetBytes($bytes)
    $secret = [Convert]::ToBase64String($bytes)
    $secret
}
finally {
    $rng.Dispose()
}
```

Set the generated value as the `JWT_SECRET` environment variable. Keep this secret private and do not commit it to Git.

## Database Setup

### First-Time Setup with an Empty Database

For a completely new, empty `ContactManagementDB` database:

1. Configure the database connection and required environment variables.
2. From the repository root, enter the backend directory using `cd backend`.
3. Start the backend using `.\gradlew.bat bootRun`.
4. Hibernate creates the `users` table. The application may stop because the required unique indexes have not yet been created. This initial verifier failure is expected.
5. Open SQL Server Management Studio (SSMS) and select `ContactManagementDB`.
6. Run `backend/database/user-version-migration.sql`.
7. Run `backend/database/user-unique-indexes.sql`.
8. Start the backend again from the `backend` directory using `.\gradlew.bat bootRun`.

The second startup should pass database index verification.

### Existing Database Setup

If `dbo.users` already exists, run both migration scripts in SSMS, in this order, before the first application startup:

1. `backend/database/user-version-migration.sql`
2. `backend/database/user-unique-indexes.sql`

If the database contains other tables but `dbo.users` does not exist, follow the First-Time Setup with an Empty Database sequence instead.

## Run the Backend

From the `backend` directory, run:

```powershell
.\gradlew.bat bootRun
```

## Run Tests

From the `backend` directory, run:

```powershell
.\gradlew.bat test
```
