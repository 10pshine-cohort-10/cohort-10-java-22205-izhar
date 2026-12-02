
### First-Time Setup with an Empty Database

For a completely new, empty `ContactManagementDB` database:

1. Configure the database connection and required environment variables.
2. Start the backend once using `.\gradlew.bat bootRun`.
3. Hibernate creates the `users` table. The application may then stop because the required unique indexes have not been created yet. This initial verifier failure is expected.
4. Open SSMS and select `ContactManagementDB`.
5. Run `backend/database/user-version-migration.sql`.
6. Run `backend/database/user-unique-indexes.sql`.
7. Start the backend again using `.\gradlew.bat bootRun`.

The second startup should pass the database index verification.

For an existing populated database, run both migration scripts before the first application startup, as described above.
