const router = require('express').Router();
const { queryAll, queryOne, run } = require('../db');

const allowedStatuses = ['Pending', 'In progress', 'Completed'];

function validateId(raw) {
  const value = Number(raw);
  return Number.isInteger(value) && value > 0 ? value : null;
}

function validateBody(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return 'Request body must be a JSON object.';
  }
  for (const field of ['title', 'category', 'description', 'status']) {
    if (typeof body[field] !== 'string') {
      return `${field.charAt(0).toUpperCase() + field.slice(1)} must be a string.`;
    }
  }
  const title = body.title.trim();
  const category = body.category.trim();
  const description = body.description.trim();
  const status = body.status.trim();
  if (title.length < 3 || title.length > 80) return 'Title must have 3 to 80 characters.';
  if (category.length < 2 || category.length > 40) return 'Category must have 2 to 40 characters.';
  if (description.length < 5 || description.length > 300) return 'Description must have 5 to 300 characters.';
  if (!allowedStatuses.includes(status)) return 'Status must be Pending, In progress or Completed.';
  return null;
}

router.get('/', (req, res, next) => {
  try {
    res.status(200).json(queryAll('SELECT id, title, category, description, status FROM records ORDER BY id'));
  } catch (error) { next(error); }
});

router.get('/:id', (req, res, next) => {
  const id = validateId(req.params.id);
  if (!id) return res.status(400).json({ message: 'Id must be a positive whole number.' });
  try {
    const row = queryOne('SELECT id, title, category, description, status FROM records WHERE id = ?', [id]);
    if (!row) return res.status(404).json({ message: 'Record not found.' });
    res.status(200).json(row);
  } catch (error) { next(error); }
});

router.post('/', (req, res, next) => {
  const errorMessage = validateBody(req.body);
  if (errorMessage) return res.status(400).json({ message: errorMessage });
  const { title, category, description, status } = req.body;
  try {
    const result = run(
      'INSERT INTO records (title, category, description, status) VALUES (?, ?, ?, ?)',
      [title.trim(), category.trim(), description.trim(), status.trim()]
    );
    res.status(201).json(queryOne('SELECT id, title, category, description, status FROM records WHERE id = ?', [Number(result.lastInsertRowid)]));
  } catch (error) { next(error); }
});

router.put('/:id', (req, res, next) => {
  const id = validateId(req.params.id);
  if (!id) return res.status(400).json({ message: 'Id must be a positive whole number.' });
  const errorMessage = validateBody(req.body);
  if (errorMessage) return res.status(400).json({ message: errorMessage });
  const { title, category, description, status } = req.body;
  try {
    const existing = queryOne('SELECT id FROM records WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ message: 'Record not found.' });
    run('UPDATE records SET title = ?, category = ?, description = ?, status = ? WHERE id = ?',
      [title.trim(), category.trim(), description.trim(), status.trim(), id]);
    res.status(200).json(queryOne('SELECT id, title, category, description, status FROM records WHERE id = ?', [id]));
  } catch (error) { next(error); }
});

router.delete('/:id', (req, res, next) => {
  const id = validateId(req.params.id);
  if (!id) return res.status(400).json({ message: 'Id must be a positive whole number.' });
  try {
    const existing = queryOne('SELECT id FROM records WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ message: 'Record not found.' });
    run('DELETE FROM records WHERE id = ?', [id]);
    res.status(200).json({ message: 'Record deleted.' });
  } catch (error) { next(error); }
});

module.exports = router;
