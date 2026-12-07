// The Gatekeeper Rule: never trust the client.
// Layer 1 (syntactic): is the shape/type of the data correct?
// Layer 2 (semantic): does the data make sense for our business rules? (see routes/users.js)
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateUserPayload(body) {
  const errors = [];

  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    return { errors: [{ field: 'body', message: 'Request body must be a JSON object' }] };
  }

  const { name, email, age } = body;

  if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 50) {
    errors.push({ field: 'name', message: 'name is required and must be a string of 2-50 characters' });
  }

  if (typeof email !== 'string' || !EMAIL_RE.test(email.trim()) || email.length > 100) {
    errors.push({ field: 'email', message: 'email is required and must be a valid email address' });
  }

  if (age !== undefined && (!Number.isInteger(age) || age < 0 || age > 120)) {
    errors.push({ field: 'age', message: 'age, if provided, must be an integer between 0 and 120' });
  }

  if (errors.length) return { errors };

  // Sanitised, whitelisted output: unknown fields are dropped (no mass-assignment).
  const clean = { name: name.trim(), email: email.trim().toLowerCase() };
  if (age !== undefined) clean.age = age;
  return { errors, clean };
}

function parseId(raw) {
  return /^[1-9]\d*$/.test(raw) ? Number(raw) : null;
}

module.exports = { validateUserPayload, parseId };
