import React, { useEffect, useState } from 'react';

function TodoForm({ editingTodo, onSubmit, onCancelEdit, isSubmitting }) {
  const [title, setTitle] = useState('');
  const [completed, setCompleted] = useState(false);
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (editingTodo) {
      setTitle(editingTodo.title);
      setCompleted(Boolean(editingTodo.completed));
      setValidationError('');
    } else {
      setTitle('');
      setCompleted(false);
      setValidationError('');
    }
  }, [editingTodo]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      setValidationError('Please enter a todo title before saving.');
      return;
    }

    setValidationError('');
    const success = await onSubmit({
      title: trimmedTitle,
      completed
    });

    if (success && !editingTodo) {
      setTitle('');
      setCompleted(false);
    }
  };

  return (
    <section className={`card form-card ${editingTodo ? 'is-editing' : ''}`}>
      <div className="form-header">
        <div>
          <h2>{editingTodo ? `Edit Task #${editingTodo.id}` : 'Add a New Task'}</h2>
          <p className="card-subtitle">
            {editingTodo
              ? 'Update the title or completion status below.'
              : 'Create a task and it will sync directly with MSSQL.'}
          </p>
        </div>
        {editingTodo && (
          <span className="editing-pill">Editing Mode</span>
        )}
      </div>

      <form onSubmit={handleSubmit} className="todo-form" noValidate>
        <div className="form-group title-group">
          <label htmlFor="todo-title">Task Title</label>
          <input
            id="todo-title"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (validationError) setValidationError('');
            }}
            placeholder="e.g., Finalize API integration and run tests..."
            disabled={isSubmitting}
            aria-invalid={Boolean(validationError)}
          />
          {validationError && (
            <span className="validation-error" role="alert">
              {validationError}
            </span>
          )}
        </div>

        <div className="form-group checkbox-group">
          <label className="toggle-label" htmlFor="todo-completed">
            <input
              id="todo-completed"
              type="checkbox"
              checked={completed}
              onChange={(e) => setCompleted(e.target.checked)}
              disabled={isSubmitting}
            />
            <span className="toggle-track" aria-hidden="true">
              <span className="toggle-thumb" />
            </span>
            <span>{completed ? 'Completed' : 'Pending'}</span>
          </label>
        </div>

        <div className="form-actions">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              editingTodo ? 'Updating...' : 'Adding...'
            ) : editingTodo ? (
              <>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                Save Changes
              </>
            ) : (
              <>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                Add Task
              </>
            )}
          </button>

          {editingTodo && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onCancelEdit}
              disabled={isSubmitting}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  );
}

export default TodoForm;
