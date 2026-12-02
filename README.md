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
3. Set the required environment variables:
   - `DB_PASSWORD`
   - `JWT_SECRET`
4. Before starting the application against an existing database, run the SQL scripts below in SQL Server Management Studio (SSMS), using the `ContactManagementDB` database.

### Database Migration Scripts

Run these scripts against the existing `dbo.users` table, in this order:

1. `backend/database/user-version-migration.sql`
   - Adds the `version` column required for optimistic locking.
   - Uses a default value so existing records receive a valid version.

2. `backend/database/user-unique-indexes.sql`
   - Adds normalized email and phone columns.
   - Creates unique indexes to prevent duplicate email addresses and phone numbers.

Run these migrations before the first application startup against an existing database. The application verifies the required unique indexes during startup.

## Run the Backend

From the `backend` directory, run:

```powershell
.\gradlew.bat bootRun