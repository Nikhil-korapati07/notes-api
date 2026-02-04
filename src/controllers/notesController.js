// Controllers - handle HTTP requests and responses
const { ApiError } = require('../utils/apiError');
const { sendSuccess } = require('../utils/response');
const {
  createNote,
  getAllNotes,
  updateNote,
  searchNotes
} = require('../services/notesService');

// POST /notes
function createNoteHandler(req, res, next) {
  try {
    const { title, content } = req.body || {};

    if (!req.body || Object.keys(req.body).length === 0) {
      throw new ApiError(400, 'Request body is required.');
    }

    let note;
    try {
      note = createNote({ title, content });
    } catch (err) {
      return next(new ApiError(400, err.message));
    }

    return sendSuccess(res, 201, note);
  } catch (err) {
    return next(err);
  }
}

// GET /notes
function getAllNotesHandler(req, res, next) {
  try {
    const notes = getAllNotes();
    return sendSuccess(res, 200, notes);
  } catch (err) {
    return next(err);
  }
}

// PUT /notes/:id - allows partial updates
function updateNoteHandler(req, res, next) {
  try {
    const { id } = req.params;

    if (!req.body || Object.keys(req.body).length === 0) {
      throw new ApiError(
        400,
        'Request body is required to update a note (title and/or content).'
      );
    }

    const { title, content } = req.body;

    let result;
    try {
      result = updateNote(id, { title, content });
    } catch (err) {
      // Validation errors from service
      return next(new ApiError(400, err.message));
    }

    if (result.type === 'not_found') {
      return next(new ApiError(404, 'Note not found.'));
    }

    if (result.type === 'no_fields') {
      return next(
        new ApiError(
          400,
          'At least one of title or content must be provided to update.'
        )
      );
    }

    if (result.type === 'no_change') {
      return sendSuccess(res, 200, result.note, 'No changes detected.');
    }

    return sendSuccess(res, 200, result.note);
  } catch (err) {
    return next(err);
  }
}

// GET /notes/search?q=...
function searchNotesHandler(req, res, next) {
  try {
    const { q } = req.query;

    if (q === undefined) {
      throw new ApiError(400, 'Query parameter "q" is required.');
    }

    let results;
    try {
      results = searchNotes(q);
    } catch (err) {
      return next(new ApiError(400, err.message));
    }

    return sendSuccess(res, 200, results);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createNoteHandler,
  getAllNotesHandler,
  updateNoteHandler,
  searchNotesHandler
};

