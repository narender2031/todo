const STORAGE_VERSION = 1;
const STORAGE_KEY = '@offline-todos:v1';

function normalizeTodoText(text) {
  if (typeof text !== 'string') {
    return '';
  }

  return text.trim();
}

function isValidTodoRecord(todo) {
  return Boolean(
    todo &&
      typeof todo.id === 'string' &&
      todo.id.trim() &&
      typeof todo.text === 'string' &&
      todo.text.trim() &&
      typeof todo.completed === 'boolean'
  );
}

function generateTodoId() {
  return `todo-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function createTodo(text, options = {}) {
  const normalizedText = normalizeTodoText(text);

  if (!normalizedText) {
    throw new Error('Todo text is required.');
  }

  const id = options.id || generateTodoId();

  return {
    id,
    text: normalizedText,
    completed: false,
  };
}

function addTodo(todos, text, options = {}) {
  return [...todos, createTodo(text, options)];
}

function toggleTodo(todos, id) {
  return todos.map((todo) => {
    if (todo.id !== id) {
      return todo;
    }

    return {
      ...todo,
      completed: !todo.completed,
    };
  });
}

function deleteTodo(todos, id) {
  return todos.filter((todo) => todo.id !== id);
}

function sanitizeTodos(todos) {
  if (!Array.isArray(todos)) {
    return [];
  }

  return todos.filter(isValidTodoRecord).map((todo) => ({
    id: todo.id,
    text: todo.text.trim(),
    completed: todo.completed,
  }));
}

function serializeTodos(todos) {
  return JSON.stringify({
    version: STORAGE_VERSION,
    todos: sanitizeTodos(todos),
  });
}

function deserializeTodosWithStatus(value) {
  if (!value) {
    return { todos: [], error: null };
  }

  try {
    const parsed = JSON.parse(value);

    if (!parsed || parsed.version !== STORAGE_VERSION || !Array.isArray(parsed.todos)) {
      return { todos: [], error: 'unsupported-storage' };
    }

    const todos = sanitizeTodos(parsed.todos);

    return {
      todos,
      error: todos.length === parsed.todos.length ? null : 'invalid-records',
    };
  } catch (error) {
    return { todos: [], error: 'malformed-storage' };
  }
}

function deserializeTodos(value) {
  return deserializeTodosWithStatus(value).todos;
}

module.exports = {
  STORAGE_KEY,
  STORAGE_VERSION,
  addTodo,
  createTodo,
  deleteTodo,
  deserializeTodos,
  deserializeTodosWithStatus,
  generateTodoId,
  normalizeTodoText,
  serializeTodos,
  toggleTodo,
};
