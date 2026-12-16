function normalizeRow(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function createTodosRepository(database) {
  async function list() {
    const rows = await database.all(
      'SELECT id, title, description, created_at, updated_at FROM todos ORDER BY id DESC'
    );

    return rows.map(normalizeRow);
  }

  async function getById(id) {
    const row = await database.get(
      'SELECT id, title, description, created_at, updated_at FROM todos WHERE id = ?',
      [id]
    );

    return normalizeRow(row);
  }

  async function create(todo) {
    const now = new Date().toISOString();
    const result = await database.run(
      `INSERT INTO todos (title, description, created_at, updated_at)
       VALUES (?, ?, ?, ?)`,
      [todo.title, todo.description, now, now]
    );

    return getById(result.lastID);
  }

  async function update(id, updates) {
    const existing = await getById(id);

    if (!existing) {
      return null;
    }

    const nextTitle = Object.prototype.hasOwnProperty.call(updates, 'title')
      ? updates.title
      : existing.title;
    const nextDescription = Object.prototype.hasOwnProperty.call(updates, 'description')
      ? updates.description
      : existing.description;
    const now = new Date().toISOString();

    await database.run(
      `UPDATE todos
       SET title = ?, description = ?, updated_at = ?
       WHERE id = ?`,
      [nextTitle, nextDescription, now, id]
    );

    return getById(id);
  }

  async function remove(id) {
    const result = await database.run('DELETE FROM todos WHERE id = ?', [id]);
    return result.changes > 0;
  }

  return {
    list,
    getById,
    create,
    update,
    remove,
  };
}

module.exports = {
  createTodosRepository,
  normalizeRow,
};
