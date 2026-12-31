import React from 'react';

function TodoTable({ todos, onEdit, onDelete, deletingId }) {
  if (todos.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon" aria-hidden="true">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <line x1="7" y1="9" x2="17" y2="9" />
            <line x1="7" y1="13" x2="13" y2="13" />
          </svg>
        </div>
        <p className="empty-title">No matching todos found</p>
        <p className="empty-subtitle">Try adjusting your search or filter, or create a new task above.</p>
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      <table className="todo-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Title</th>
            <th>Completed Status</th>
            <th className="actions-heading">Actions</th>
          </tr>
        </thead>
        <tbody>
          {todos.map((todo) => (
            <tr key={todo.id}>
              <td className="id-cell">#{todo.id}</td>
              <td className={todo.completed ? 'title-cell completed-text' : 'title-cell'}>
                {todo.title}
              </td>
              <td>
                <span
                  className={`status-badge ${
                    todo.completed ? 'status-completed' : 'status-pending'
                  }`}
                >
                  {todo.completed ? 'Completed' : 'Pending'}
                </span>
              </td>
              <td className="actions-cell">
                <button
                  type="button"
                  className="btn btn-small btn-edit"
                  onClick={() => onEdit(todo)}
                  disabled={deletingId === todo.id}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4Z" />
                  </svg>
                  Edit
                </button>
                <button
                  type="button"
                  className="btn btn-small btn-delete"
                  onClick={() => onDelete(todo)}
                  disabled={deletingId === todo.id}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                    <path d="M10 11v6" />
                    <path d="M14 11v6" />
                  </svg>
                  {deletingId === todo.id ? 'Deleting...' : 'Delete'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default TodoTable;

