IF DB_ID('TodoDb') IS NULL
BEGIN
    CREATE DATABASE TodoDb;
END
GO

USE TodoDb;
GO

IF OBJECT_ID('dbo.Todos', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Todos (
        Id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        Title NVARCHAR(255) NOT NULL,
        Completed BIT NOT NULL DEFAULT 0,
        UserId INT NOT NULL DEFAULT 1
    );
END
GO

-- Seed sample data (25 todos for testing pagination across 3 pages)
IF NOT EXISTS (SELECT 1 FROM dbo.Todos)
BEGIN
    INSERT INTO dbo.Todos (Title, Completed, UserId) VALUES
    (N'Learn React Hooks', 1, 1),
    (N'Set up .NET Core Web API', 1, 1),
    (N'Configure MSSQL Database', 1, 1),
    (N'Implement client-side pagination', 0, 1),
    (N'Add 500ms debounced search', 0, 1),
    (N'Create Todo form validation', 0, 1),
    (N'Build Edit Todo workflow', 0, 1),
    (N'Add Delete confirmation dialog', 0, 1),
    (N'Handle API errors gracefully', 0, 1),
    (N'Add loading spinner indicator', 1, 1),
    (N'Configure CORS policy in .NET API', 1, 1),
    (N'Test GET /todos endpoint', 0, 1),
    (N'Test POST /todos endpoint', 0, 1),
    (N'Test PUT /todos/{id} endpoint', 0, 1),
    (N'Test DELETE /todos/{id} endpoint', 0, 1),
    (N'Review responsive table layout', 0, 1),
    (N'Refactor API service module', 1, 1),
    (N'Verify pagination after search', 0, 1),
    (N'Verify pagination after delete', 0, 1),
    (N'Write README setup instructions', 0, 1),
    (N'Commit project files to Git', 0, 1),
    (N'Push repository to GitHub', 0, 1),
    (N'Prepare local demo environment', 0, 1),
    (N'Double-check code cleanliness', 0, 1),
    (N'Submit assessment link', 0, 1);
END
GO
