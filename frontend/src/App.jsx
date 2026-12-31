import React, { useEffect, useMemo, useState } from 'react';
import {
  createTodo,
  deleteTodo,
  fetchTodos,
  updateTodo
} from './services/todoApi';
import { useDebounce } from './hooks/useDebounce';
import TodoForm from './components/TodoForm';
import TodoTable from './components/TodoTable';
import Pagination from './components/Pagination';

const ITEMS_PER_PAGE = 10;

function App() {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [editingTodo, setEditingTodo] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');

  const debouncedSearch = useDebounce(searchTerm, 500);

  const loadTodos = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchTodos();
      setTodos(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Failed to load todos. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTodos();
  }, []);

  // Reset to page 1 when the debounced search query changes
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch]);

  const filteredTodos = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();
    if (!query) return todos;
    return todos.filter((todo) => todo.title.toLowerCase().includes(query));
  }, [todos, debouncedSearch]);

  const totalPages = Math.max(1, Math.ceil(filteredTodos.length / ITEMS_PER_PAGE));

  const completedCount = useMemo(
    () => todos.filter((todo) => todo.completed).length,
    [todos]
  );
  const pendingCount = todos.length - completedCount;

  // Ensure currentPage stays within bounds after deletions or filtering
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedTodos = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredTodos.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredTodos, currentPage]);

  const showNotice = (message) => {
    setStatusMessage(message);
    setTimeout(() => {
      setStatusMessage((prev) => (prev === message ? '' : prev));
    }, 3000);
  };

  const handleFormSubmit = async ({ title, completed }) => {
    setIsSubmitting(true);
    setError('');

    try {
      if (editingTodo) {
        const payload = {
          id: editingTodo.id,
          title,
          completed,
          userId: editingTodo.userId ?? 1
        };

        const updated = await updateTodo(editingTodo.id, payload);
        const mergedTodo = updated && updated.id !== undefined ? updated : payload;

        setTodos((prev) =>
          prev.map((todo) => (todo.id === editingTodo.id ? mergedTodo : todo))
        );
        setEditingTodo(null);
        showNotice(`Todo #${editingTodo.id} updated successfully.`);
      } else {
        const payload = {
          title,
          completed,
          userId: 1
        };

        const created = await createTodo(payload);
        // Generate a temporary unique ID if the API response does not supply one
        const tempId = Date.now();
        const newTodo = {
          ...payload,
          ...(created && typeof created === 'object' ? created : {}),
          id: created?.id ?? tempId
        };

        setTodos((prev) => [newTodo, ...prev]);
        setCurrentPage(1);
        showNotice('Todo created successfully.');
      }
      return true;
    } catch (err) {
      setError(
        err.message ||
        `Failed to ${editingTodo ? 'update' : 'create'} todo. Please try again.`
      );
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditClick = (todo) => {
    setEditingTodo(todo);
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingTodo(null);
  };

  const handleDeleteClick = async (todo) => {
    const confirmed = window.confirm('Are you sure you want to delete this todo?');
    if (!confirmed) return;

    setDeletingId(todo.id);
    setError('');
    try {
      await deleteTodo(todo.id);
      setTodos((prev) => prev.filter((item) => item.id !== todo.id));
      if (editingTodo?.id === todo.id) {
        setEditingTodo(null);
      }
      showNotice(`Todo #${todo.id} deleted successfully.`);
    } catch (err) {
      setError(err.message || 'Failed to delete todo. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-badge">Full-Stack Assessment</div>
        <h1>Todo Management</h1>
        <p className="subtitle">
          React &bull; .NET Core Web API &bull; MSSQL
        </p>
      </header>

      <section className="stats-grid" aria-label="Todo summary">
        <div className="stat-card">
          <span className="stat-label">Total Tasks</span>
          <span className="stat-value">{todos.length}</span>
        </div>
        <div className="stat-card stat-completed">
          <span className="stat-label">Completed</span>
          <span className="stat-value">{completedCount}</span>
        </div>
        <div className="stat-card stat-pending">
          <span className="stat-label">Pending</span>
          <span className="stat-value">{pendingCount}</span>
        </div>
      </section>

      <main>
        {error && (
          <div className="alert alert-error" role="alert">
            <span>{error}</span>
            <button
              type="button"
              className="btn btn-small btn-secondary"
              onClick={loadTodos}
            >
              Retry
            </button>
          </div>
        )}

        {statusMessage && (
          <div className="alert alert-success" role="status">
            {statusMessage}
          </div>
        )}

        <TodoForm
          editingTodo={editingTodo}
          onSubmit={handleFormSubmit}
          onCancelEdit={handleCancelEdit}
          isSubmitting={isSubmitting}
        />

        <section className="card list-card">
          <div className="toolbar">
            <h2>Todos ({filteredTodos.length})</h2>
            <div className="search-box">
              <label htmlFor="search-todos" className="sr-only">
                Search todos by title
              </label>
              <input
                id="search-todos"
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by title..."
              />
            </div>
          </div>

          {loading ? (
            <div className="loading-state" role="status">
              <div className="spinner" aria-hidden="true" />
              <p>Loading todos...</p>
            </div>
          ) : (
            <>
              <TodoTable
                todos={paginatedTodos}
                onEdit={handleEditClick}
                onDelete={handleDeleteClick}
                deletingId={deletingId}
              />

              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            </>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
