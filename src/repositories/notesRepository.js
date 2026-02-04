// In-memory storage for notes
// Can be replaced with a database later without changing other files

let nextId = 1;
const notes = [];

function generateId() {
  const id = String(nextId);
  nextId += 1;
  return id;
}

function create(noteData) {
  const nowIso = new Date().toISOString();

  const note = {
    id: generateId(),
    title: noteData.title,
    content: noteData.content,
    created_at: nowIso,
    updated_at: nowIso
  };

  notes.push(note);
  return note;
}

function getAll() {
  return [...notes];
}

function findById(id) {
  return notes.find((n) => n.id === id) || null;
}

function update(id, fieldsToUpdate) {
  const note = findById(id);
  if (!note) return null;

  const nowIso = new Date().toISOString();

  if (fieldsToUpdate.title !== undefined) {
    note.title = fieldsToUpdate.title;
  }
  if (fieldsToUpdate.content !== undefined) {
    note.content = fieldsToUpdate.content;
  }
  note.updated_at = nowIso;

  return note;
}

module.exports = {
  create,
  getAll,
  findById,
  update
};

