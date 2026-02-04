const express = require('express');

const {
  createNoteHandler,
  getAllNotesHandler,
  updateNoteHandler,
  searchNotesHandler
} = require('../controllers/notesController');

const { createNoteRateLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

// Note: /search must come before /:id to avoid route conflicts
router.get('/search', searchNotesHandler);

// Get all notes
router.get('/', getAllNotesHandler);

// Create note with rate limiting middleware
router.post('/', createNoteRateLimiter, createNoteHandler);

// Update note
router.put('/:id', updateNoteHandler);

module.exports = router;

