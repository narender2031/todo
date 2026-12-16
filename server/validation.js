const TITLE_MAX_LENGTH = 120;
const DESCRIPTION_MAX_LENGTH = 2000;

function isPlainObject(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    !Array.isArray(value)
  );
}

function parseId(value) {
  if (!/^\d+$/.test(String(value))) {
    return null;
  }

  const id = Number(value);

  if (!Number.isSafeInteger(id) || id < 1) {
    return null;
  }

  return id;
}

function addFieldError(errors, field, message) {
  errors.push({ field, message });
}

function validateTodoPayload(body, options = {}) {
  const partial = options.partial === true;
  const errors = [];
  const allowedFields = ['title', 'description'];

  if (!isPlainObject(body)) {
    return {
      valid: false,
      errors: [{ field: 'body', message: 'Request body must be a JSON object.' }],
    };
  }

  const hasTitle = Object.prototype.hasOwnProperty.call(body, 'title');
  const hasDescription = Object.prototype.hasOwnProperty.call(body, 'description');
  const normalized = {};

  Object.keys(body).forEach((field) => {
    if (!allowedFields.includes(field)) {
      addFieldError(errors, field, 'Unsupported field.');
    }
  });

  if (!partial || hasTitle) {
    if (typeof body.title !== 'string') {
      addFieldError(errors, 'title', 'Title is required and must be a string.');
    } else {
      const title = body.title.trim();

      if (!title) {
        addFieldError(errors, 'title', 'Title is required.');
      } else if (title.length > TITLE_MAX_LENGTH) {
        addFieldError(errors, 'title', `Title must be ${TITLE_MAX_LENGTH} characters or fewer.`);
      } else {
        normalized.title = title;
      }
    }
  }

  if (!partial || hasDescription) {
    const rawDescription = hasDescription ? body.description : '';

    if (typeof rawDescription !== 'string') {
      addFieldError(errors, 'description', 'Description must be a string.');
    } else {
      const description = rawDescription.trim();

      if (description.length > DESCRIPTION_MAX_LENGTH) {
        addFieldError(
          errors,
          'description',
          `Description must be ${DESCRIPTION_MAX_LENGTH} characters or fewer.`
        );
      } else {
        normalized.description = description;
      }
    }
  }

  if (partial && !hasTitle && !hasDescription) {
    addFieldError(errors, 'body', 'At least one supported field is required.');
  }

  return {
    valid: errors.length === 0,
    errors,
    value: normalized,
  };
}

module.exports = {
  TITLE_MAX_LENGTH,
  DESCRIPTION_MAX_LENGTH,
  parseId,
  validateTodoPayload,
};
