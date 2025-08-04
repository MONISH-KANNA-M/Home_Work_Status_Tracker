const express = require('express');
const {
  getAllHomework,
  createHomework,
  updateHomework,
  deleteHomework,
  getHomeworkStats
} = require('../controllers/homeworkController');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// GET /api/homework
router.get('/', getAllHomework);

// POST /api/homework
router.post('/', createHomework);

// PUT /api/homework/:id
router.put('/:id', updateHomework);

// DELETE /api/homework/:id
router.delete('/:id', deleteHomework);

// GET /api/homework/stats
router.get('/stats', getHomeworkStats);

module.exports = router;