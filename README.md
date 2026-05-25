## Git Clone

```bash
git clone <repository-url>
```

## Database Setup and Migration

1. Open PostgreSQL.
2. Create a database named `product_management_system`.
3. Change the connection string in `backend/backend/appsettings.json`.
   - Note: `appsettings.json` contains local configuration and should not be pushed to GitHub.
4. Open a terminal and cd backend/backend.
5. Run these command for migration:

```bash
dotnet build
dotnet ef migrations add InitialCreate
dotnet ef database update
```

## Backend

1. Open Visual Studio.
2. Select **Open a project or solution**.
3. Choose `backend.slnx`.
4. Run using HTTPS.

## Frontend

1. Open a terminal cd frontend.
2. Run:

```bash
npm install
ng s
```
