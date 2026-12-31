const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'https://localhost/todos'
).replace(/\/+$/, '');

// Normalize so both "https://localhost" and "https://localhost/todos" work cleanly
const TODOS_ENDPOINT = API_BASE_URL.endsWith('/todos')
  ? API_BASE_URL
  : `${API_BASE_URL}/todos`;

async function handleResponse(response) {
  if (!response.ok) {
    let errorMessage = `Request failed with status ${response.status}`;
    try {
      const errorData = await response.json();
      if (errorData?.message || errorData?.title) {
        errorMessage = errorData.message || errorData.title;
      }
    } catch {
      // Ignore JSON parse errors on non-JSON error bodies
    }
    throw new Error(errorMessage);
  }

  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    return response.json();
  }
  return null;
}

export async function fetchTodos() {
  const response = await fetch(TODOS_ENDPOINT, {
    method: 'GET',
    headers: { Accept: 'application/json' }
  });
  return handleResponse(response);
}

export async function createTodo(payload) {
  const response = await fetch(TODOS_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json'
    },
    body: JSON.stringify(payload)
  });
  return handleResponse(response);
}

export async function updateTodo(id, payload) {
  const response = await fetch(`${TODOS_ENDPOINT}/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json'
    },
    body: JSON.stringify(payload)
  });
  return handleResponse(response);
}

export async function deleteTodo(id) {
  const response = await fetch(`${TODOS_ENDPOINT}/${id}`, {
    method: 'DELETE',
    headers: { Accept: 'application/json' }
  });
  return handleResponse(response);
}
