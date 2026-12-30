const assert = require('assert');

const {
  addTodo,
  createTodo,
  deleteTodo,
  deserializeTodos,
  deserializeTodosWithStatus,
  serializeTodos,
  toggleTodo,
} = require('../src/todos');

function test(name, fn) {
  try {
    fn();
    console.log(`✓ ${name}`);
  } catch (error) {
    console.error(`✗ ${name}`);
    throw error;
  }
}

test('creates a stable trimmed todo record', () => {
  assert.deepStrictEqual(createTodo('  Buy milk  ', { id: 'todo-1' }), {
    id: 'todo-1',
    text: 'Buy milk',
    completed: false,
  });
});

test('rejects whitespace-only todos', () => {
  assert.throws(() => createTodo('   '), /Todo text is required/);
});

test('adds todos without mutating the current array', () => {
  const original = [createTodo('First', { id: 'todo-1' })];
  const next = addTodo(original, 'Second', { id: 'todo-2' });

  assert.strictEqual(original.length, 1);
  assert.deepStrictEqual(next.map((todo) => todo.id), ['todo-1', 'todo-2']);
  assert.notStrictEqual(next, original);
});

test('toggles completion in both directions immutably', () => {
  const original = [createTodo('Walk dog', { id: 'todo-1' })];
  const completed = toggleTodo(original, 'todo-1');
  const active = toggleTodo(completed, 'todo-1');

  assert.strictEqual(original[0].completed, false);
  assert.strictEqual(completed[0].completed, true);
  assert.strictEqual(active[0].completed, false);
  assert.notStrictEqual(completed, original);
  assert.notStrictEqual(completed[0], original[0]);
});

test('deletes todos by id without mutating remaining records', () => {
  const first = createTodo('First', { id: 'todo-1' });
  const second = createTodo('Second', { id: 'todo-2' });
  const next = deleteTodo([first, second], 'todo-1');

  assert.deepStrictEqual(next, [second]);
});

test('round trips valid persisted todos', () => {
  const todos = [
    createTodo('One', { id: 'todo-1' }),
    { ...createTodo('Two', { id: 'todo-2' }), completed: true },
  ];

  assert.deepStrictEqual(deserializeTodos(serializeTodos(todos)), todos);
});

test('recovers safely from absent malformed obsolete or invalid stored data', () => {
  assert.deepStrictEqual(deserializeTodos(null), []);
  assert.deepStrictEqual(deserializeTodos('{bad json'), []);
  assert.deepStrictEqual(deserializeTodos(JSON.stringify({ version: 0, todos: [] })), []);
  assert.deepStrictEqual(
    deserializeTodos(JSON.stringify({
      version: 1,
      todos: [
        { id: 'todo-1', text: '  Keep me  ', completed: false },
        { id: '', text: 'Missing id', completed: false },
        { id: 'todo-2', text: 'Missing completed' },
      ],
    })),
    [{ id: 'todo-1', text: 'Keep me', completed: false }]
  );
});

test('reports invalid stored data without throwing', () => {
  assert.deepStrictEqual(deserializeTodosWithStatus('{bad json'), {
    todos: [],
    error: 'malformed-storage',
  });

  assert.deepStrictEqual(
    deserializeTodosWithStatus(JSON.stringify({ version: 1, todos: [{ id: '', text: 'Bad', completed: false }] })),
    { todos: [], error: 'invalid-records' }
  );
});
