// Service layer - handles business logic
const repository = require('../repositories/notesRepository');
const { safeTrim, isNonEmptyString } = require('../utils/validation');

// Create a new note
function createNote({ title, content }) {
  const trimmedTitle = safeTrim(title);
  const trimmedContent = safeTrim(content);

  if (!isNonEmptyString(trimmedTitle)) {
    throw new Error('Title is required and must be a non-empty string.');
  }

  if (!isNonEmptyString(trimmedContent)) {
    throw new Error('Content is required and must be a non-empty string.');
  }

  const note = repository.create({
    title: trimmedTitle,
    content: trimmedContent
  });

  return note;
}

// Get all notes, sorted by most recently updated
function getAllNotes() {
  const all = repository.getAll();
  return all.sort((a, b) => {
    return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
  });
}

// Update a note - supports partial updates
// Returns object with type: 'not_found' | 'no_change' | 'no_fields' | 'updated'
function updateNote(id, { title, content }) {
  const note = repository.findById(id);
  if (!note) {
    return { type: 'not_found', note: null };
  }

  const hasTitle = title !== undefined;
  const hasContent = content !== undefined;

  if (!hasTitle && !hasContent) {
    return { type: 'no_fields', note };
  }

  const trimmedTitle = hasTitle ? safeTrim(title) : undefined;
  const trimmedContent = hasContent ? safeTrim(content) : undefined;

  // Validate the fields if they were provided
  if (hasTitle && !isNonEmptyString(trimmedTitle)) {
    throw new Error('Title, if provided, must be a non-empty string.');
  }
  if (hasContent && !isNonEmptyString(trimmedContent)) {
    throw new Error('Content, if provided, must be a non-empty string.');
  }

  // Check if anything actually changed
  const willChangeTitle = hasTitle && trimmedTitle !== note.title;
  const willChangeContent = hasContent && trimmedContent !== note.content;

  if (!willChangeTitle && !willChangeContent) {
    return { type: 'no_change', note };
  }

  const updated = repository.update(id, {
    title: hasTitle ? trimmedTitle : undefined,
    content: hasContent ? trimmedContent : undefined
  });

  return { type: 'updated', note: updated };
}

// Search notes by query (searches in title and content)
function searchNotes(rawQuery) {
  const query = safeTrim(rawQuery);

  if (!isNonEmptyString(query)) {
    throw new Error('Search query must be a non-empty string.');
  }

  const qLower = query.toLowerCase();
  const all = repository.getAll();

  const matches = all.filter((note) => {
    return (
      note.title.toLowerCase().includes(qLower) ||
      note.content.toLowerCase().includes(qLower)
    );
  });

  // Sort by most recently updated
  return matches.sort((a, b) => {
    return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
  });
}

module.exports = {
  createNote,
  getAllNotes,
  updateNote,
  searchNotes
};

