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
  const [statusFilter, setStatusFilter] = useState('all');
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

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, statusFilter]);

  const completedCount = useMemo(
    () => todos.filter((todo) => todo.completed).length,
    [todos]
  );
  const pendingCount = todos.length - completedCount;
  const completionRate =
    todos.length > 0 ? Math.round((completedCount / todos.length) * 100) : 0;

  const filteredTodos = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();
    return todos.filter((todo) => {
      const matchesSearch = !query || todo.title.toLowerCase().includes(query);
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'completed' && todo.completed) ||
        (statusFilter === 'pending' && !todo.completed);
      return matchesSearch && matchesStatus;
    });
  }, [todos, debouncedSearch, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredTodos.length / ITEMS_PER_PAGE));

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
        showNotice(`Task #${editingTodo.id} updated successfully.`);
      } else {
        const payload = {
          title,
          completed,
          userId: 1
        };

        const created = await createTodo(payload);
        const tempId = Date.now();
        const newTodo = {
          ...payload,
          ...(created && typeof created === 'object' ? created : {}),
          id: created?.id ?? tempId
        };

        setTodos((prev) => [newTodo, ...prev]);
        setCurrentPage(1);
        showNotice('New task added successfully.');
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
      showNotice(`Task #${todo.id} deleted.`);
    } catch (err) {
      setError(err.message || 'Failed to delete todo. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="page-shell">
      <nav className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <div className="brand-mark" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 11 12 14 22 4" />
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            </div>
            <span className="brand-name">TaskFlow</span>
            <span className="brand-tag">Todo Manager</span>
          </div>
        </div>
      </nav>

      <div className="app-container">
        <header className="hero-header">
          <div>
            <h1>Todo Management Workspace</h1>
            <p className="subtitle">
              Track, search, and manage your tasks with React, .NET Core Web API &amp; MSSQL.
            </p>
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={loadTodos}
            disabled={loading}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="23 4 23 10 17 10" />
              <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
            </svg>
            Refresh
          </button>
        </header>

        <section className="stats-grid" aria-label="Todo summary">
          <div className="stat-card">
            <span className="stat-label">Total Tasks</span>
            <span className="stat-value">{todos.length}</span>
            <span className="stat-hint">Stored in MSSQL</span>
          </div>
          <div className="stat-card stat-completed">
            <span className="stat-label">Completed</span>
            <span className="stat-value">{completedCount}</span>
            <span className="stat-hint">{completionRate}% done</span>
          </div>
          <div className="stat-card stat-pending">
            <span className="stat-label">Pending</span>
            <span className="stat-value">{pendingCount}</span>
            <span className="stat-hint">Ready for action</span>
          </div>
          <div className="stat-card stat-progress">
            <div className="progress-top">
              <span className="stat-label">Progress</span>
              <span className="progress-pct">{completionRate}%</span>
            </div>
            <div className="progress-bar" role="progressbar" aria-valuenow={completionRate} aria-valuemin={0} aria-valuemax={100}>
              <div className="progress-fill" style={{ width: `${completionRate}%` }} />
            </div>
            <span className="stat-hint">
              {completedCount} of {todos.length} completed
            </span>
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
              <span>{statusMessage}</span>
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
              <div className="toolbar-left">
                <h2>Tasks</h2>
                <span className="count-chip">{filteredTodos.length}</span>
                <div className="filter-tabs" role="tablist" aria-label="Filter todos by status">
                  {['all', 'pending', 'completed'].map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={statusFilter === tab}
                      className={`filter-tab ${statusFilter === tab ? 'active' : ''}`}
                      onClick={() => setStatusFilter(tab)}
                    >
                      {tab.charAt(0).toUpperCase() + tab.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="search-box">
                <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <label htmlFor="search-todos" className="sr-only">
                  Search todos by title
                </label>
                <input
                  id="search-todos"
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by title (500ms debounce)..."
                />
              </div>
            </div>

            {loading ? (
              <div className="loading-state" role="status">
                <div className="spinner" aria-hidden="true" />
                <p>Loading your tasks from the API...</p>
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
    </div>
  );
}

export default App;
