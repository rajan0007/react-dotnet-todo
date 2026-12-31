# Todo Management Application

Full-stack Todo Management Application built for the React + .NET Core + MSSQL technical assessment.

## Project Structure

```text
├── frontend/                  # React (Vite) frontend application
│   ├── src/
│   │   ├── components/
│   │   │   ├── Pagination.jsx
│   │   │   ├── TodoForm.jsx
│   │   │   └── TodoTable.jsx
│   │   ├── hooks/
│   │   │   └── useDebounce.js
│   │   ├── services/
│   │   │   └── todoApi.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── backend/TodoApi/           # .NET 8 Core Web API (EF Core + SQL Server)
│   ├── Controllers/
│   │   └── TodosController.cs
│   ├── Data/
│   │   └── TodoDbContext.cs
│   ├── Models/
│   │   └── TodoItem.cs
│   ├── Program.cs
│   ├── TodoApi.csproj
│   └── appsettings.json
└── database/
    └── schema.sql             # MSSQL database creation & seed script
```

## Features

- **Load Todos**: Fetches todos on initial page load with a loading spinner and error banner + retry button.
- **Pagination**: Client-side pagination displaying **10 todos per page** with Previous, Next, direct page numbers, and current/total page indicator.
- **Display Todos**: Responsive table showing `ID`, `Title`, `Completed Status` (`Completed` / `Pending`), and `Actions` (`Edit` / `Delete`).
- **Debounced Search**: Case-insensitive title search with a **500ms debounce**; pagination resets and updates with filtered results.
- **Create Todo**: Controlled form with required `Title` validation and `Completed` checkbox; sends `POST /todos`, generates a temporary unique ID if needed, and updates the UI immediately.
- **Update Todo**: Clicking `Edit` populates the form; sends `PUT /todos/{id}` and updates the UI immediately without refreshing the page.
- **Delete Todo**: Prompts with `window.confirm("Are you sure you want to delete this todo?")`, sends `DELETE /todos/{id}`, removes the item, and adjusts pagination.

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/todos` | Fetch all todos |
| `GET` | `/todos/{id}` | Fetch a single todo |
| `POST` | `/todos` | Create a new todo |
| `PUT` | `/todos/{id}` | Update an existing todo |
| `DELETE` | `/todos/{id}` | Delete a todo |

## How to Run

### 1. Database (MSSQL)
Run `database/schema.sql` in SQL Server Management Studio (SSMS) or Azure Data Studio to create `TodoDb`, the `Todos` table, and 25 seed records.

### 2. Backend (.NET 8 Core Web API)
Update the connection string in `backend/TodoApi/appsettings.json` if needed, then run:

```bash
cd backend/TodoApi
dotnet restore
dotnet run
```

### 3. Frontend (React)
Create a `.env` file in `frontend/` (based on `frontend/.env.example`) pointing to your running API URL:

```env
VITE_API_BASE_URL=https://localhost:5001
```

Then install dependencies and start the dev server:

```bash
cd frontend
npm install
npm run dev
```
