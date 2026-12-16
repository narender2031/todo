let ExpoConstants = {};

try {
  const Expo = require('expo');
  ExpoConstants = Expo.Constants || {};
} catch (error) {
  ExpoConstants = {};
}

const DEFAULT_API_BASE_URL = 'http://localhost:3000';

function getApiBaseUrl() {
  const manifest = ExpoConstants.manifest || {};
  const extra = manifest.extra || {};
  return (extra.apiBaseUrl || DEFAULT_API_BASE_URL).replace(/\/$/, '');
}

function getErrorMessage(payload, fallback) {
  if (payload && payload.error && payload.error.message) {
    return payload.error.message;
  }

  return fallback;
}

async function request(path, options = {}) {
  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  if (response.status === 204) {
    return null;
  }

  let payload = null;

  try {
    payload = await response.json();
  } catch (error) {
    payload = null;
  }

  if (!response.ok) {
    const error = new Error(getErrorMessage(payload, 'Todo API request failed.'));
    error.status = response.status;
    error.payload = payload;
    throw error;
  }

  return payload;
}

function listTodos() {
  return request('/api/todos').then((payload) => payload.todos);
}

function getTodo(id) {
  return request(`/api/todos/${id}`).then((payload) => payload.todo);
}

function createTodo(todo) {
  return request('/api/todos', {
    method: 'POST',
    body: JSON.stringify(todo),
  }).then((payload) => payload.todo);
}

function updateTodo(id, todo) {
  return request(`/api/todos/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(todo),
  }).then((payload) => payload.todo);
}

function deleteTodo(id) {
  return request(`/api/todos/${id}`, {
    method: 'DELETE',
  });
}

module.exports = {
  DEFAULT_API_BASE_URL,
  getApiBaseUrl,
  listTodos,
  getTodo,
  createTodo,
  updateTodo,
  deleteTodo,
};
