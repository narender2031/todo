const express = require('express');
const { createTodosRepository } = require('./todosRepository');
const { parseId, validateTodoPayload } = require('./validation');

function errorEnvelope(code, message, details) {
  const error = { code, message };

  if (details) {
    error.details = details;
  }

  return { error };
}

function sendValidationError(res, message, details) {
  res.status(400).json(errorEnvelope('VALIDATION_ERROR', message, details));
}

function createApp(options) {
  if (!options || !options.database) {
    throw new Error('createApp requires an injected database.');
  }

  const app = express();
  const repository = options.repository || createTodosRepository(options.database);

  app.use(express.json());

  app.get('/api/todos', async (req, res, next) => {
    try {
      const todos = await repository.list();
      res.json({ todos });
    } catch (error) {
      next(error);
    }
  });

  app.get('/api/todos/:id', async (req, res, next) => {
    try {
      const id = parseId(req.params.id);

      if (!id) {
        sendValidationError(res, 'Todo ID must be a positive integer.', [
          { field: 'id', message: 'Todo ID must be a positive integer.' },
        ]);
        return;
      }

      const todo = await repository.getById(id);

      if (!todo) {
        res.status(404).json(errorEnvelope('NOT_FOUND', 'Todo not found.'));
        return;
      }

      res.json({ todo });
    } catch (error) {
      next(error);
    }
  });

  app.post('/api/todos', async (req, res, next) => {
    try {
      const validation = validateTodoPayload(req.body);

      if (!validation.valid) {
        sendValidationError(res, 'Todo payload is invalid.', validation.errors);
        return;
      }

      const todo = await repository.create(validation.value);
      res.status(201).json({ todo });
    } catch (error) {
      next(error);
    }
  });

  app.patch('/api/todos/:id', async (req, res, next) => {
    try {
      const id = parseId(req.params.id);

      if (!id) {
        sendValidationError(res, 'Todo ID must be a positive integer.', [
          { field: 'id', message: 'Todo ID must be a positive integer.' },
        ]);
        return;
      }

      const validation = validateTodoPayload(req.body, { partial: true });

      if (!validation.valid) {
        sendValidationError(res, 'Todo payload is invalid.', validation.errors);
        return;
      }

      const todo = await repository.update(id, validation.value);

      if (!todo) {
        res.status(404).json(errorEnvelope('NOT_FOUND', 'Todo not found.'));
        return;
      }

      res.json({ todo });
    } catch (error) {
      next(error);
    }
  });

  app.delete('/api/todos/:id', async (req, res, next) => {
    try {
      const id = parseId(req.params.id);

      if (!id) {
        sendValidationError(res, 'Todo ID must be a positive integer.', [
          { field: 'id', message: 'Todo ID must be a positive integer.' },
        ]);
        return;
      }

      const deleted = await repository.remove(id);

      if (!deleted) {
        res.status(404).json(errorEnvelope('NOT_FOUND', 'Todo not found.'));
        return;
      }

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  });

  app.use((error, req, res, next) => {
    if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
      res.status(400).json(
        errorEnvelope('MALFORMED_JSON', 'Request body must contain valid JSON.')
      );
      return;
    }

    next(error);
  });

  app.use((error, req, res, next) => {
    if (res.headersSent) {
      next(error);
      return;
    }

    if (process.env.NODE_ENV !== 'test') {
      console.error(error);
    }

    res.status(500).json(errorEnvelope('INTERNAL_ERROR', 'An unexpected error occurred.'));
  });

  return app;
}

module.exports = {
  createApp,
  errorEnvelope,
};
