const express = require('express');
const store = require('../store');
const { ApiError } = require('../errors');
const { validateUserPayload, parseId } = require('../validators/user');

const router = express.Router();

// Resolve :id once for every route that has it (400 for malformed, 404 for missing).
router.param('id', (req, res, next, raw) => {
  const id = parseId(raw);
  if (id === null) return next(new ApiError(400, 'INVALID_ID', 'id must be a positive integer'));
  req.userId = id;
  next();
});

// GET /api/users?search=ada&page=1&limit=10
router.get('/', (req, res, next) => {
  try {
    const page = req.query.page === undefined ? 1 : Number(req.query.page);
    const limit = req.query.limit === undefined ? 10 : Number(req.query.limit);
    if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 100) {
      throw new ApiError(400, 'INVALID_QUERY', 'page must be >= 1 and limit must be between 1 and 100');
    }

    let list = store.all();
    if (typeof req.query.search === 'string' && req.query.search.trim()) {
      const q = req.query.search.trim().toLowerCase();
      list = list.filter((u) => u.name.toLowerCase().includes(q) || u.email.includes(q));
    }

    const total = list.length;
    const data = list.slice((page - 1) * limit, page * limit);
    res.status(200).json({ data, meta: { total, page, limit } });
  } catch (err) { next(err); }
});

// GET /api/users/:id
router.get('/:id', (req, res, next) => {
  const user = store.findById(req.userId);
  if (!user) return next(new ApiError(404, 'USER_NOT_FOUND', `No user with id ${req.userId}`));
  res.status(200).json({ data: user });
});

// POST /api/users
router.post('/', (req, res, next) => {
  const { errors, clean } = validateUserPayload(req.body);
  if (errors.length) return next(new ApiError(400, 'VALIDATION_FAILED', 'Invalid user data', errors));

  // Semantic validation: is the logic valid? (unique email)
  if (store.findByEmail(clean.email)) {
    return next(new ApiError(409, 'EMAIL_TAKEN', 'A user with this email already exists'));
  }

  const user = store.create(clean);
  res.status(201).location(`/api/users/${user.id}`).json({ data: user });
});

// PUT /api/users/:id (full replacement, idempotent)
router.put('/:id', (req, res, next) => {
  if (!store.findById(req.userId)) {
    return next(new ApiError(404, 'USER_NOT_FOUND', `No user with id ${req.userId}`));
  }
  const { errors, clean } = validateUserPayload(req.body);
  if (errors.length) return next(new ApiError(400, 'VALIDATION_FAILED', 'Invalid user data', errors));

  const clash = store.findByEmail(clean.email);
  if (clash && clash.id !== req.userId) {
    return next(new ApiError(409, 'EMAIL_TAKEN', 'A user with this email already exists'));
  }
  res.status(200).json({ data: store.replace(req.userId, clean) });
});

// DELETE /api/users/:id
router.delete('/:id', (req, res, next) => {
  if (!store.remove(req.userId)) {
    return next(new ApiError(404, 'USER_NOT_FOUND', `No user with id ${req.userId}`));
  }
  res.status(204).end();
});

module.exports = router;
