# Notes API

A REST API for managing notes built with Node.js and Express. This was built as an assignment submission.

## Features

- Create notes with validation
- Get all notes (sorted by most recently updated)
- Update notes (supports partial updates)
- Search notes (case-insensitive, searches title and content)
- Rate limiting (5 note creations per minute)
- Input validation and trimming

## Quick Start

### Prerequisites
- Node.js (v14 or higher)
- npm

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the server:
   ```bash
   npm start
   ```

   Server runs on `http://localhost:3000`

### Development Mode
For auto-restart during development:
```bash
npm run dev
```

## API Endpoints

### Base URL
```
http://localhost:3000
```

### 1. Create a Note
**POST** `/notes`

**Request Body:**
```json
{
  "title": "Meeting Notes",
  "content": "Discussed hiring plan and deadlines"
}
```

**Rules:**
- `title` is required (non-empty string)
- `content` is required (non-empty string)
- Extra spaces are automatically trimmed
- Empty strings (like `"   "`) are rejected
- Rate limited to 5 creations per minute per client

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": "1",
    "title": "Meeting Notes",
    "content": "Discussed hiring plan and deadlines",
    "created_at": "2026-02-04T16:09:51.780Z",
    "updated_at": "2026-02-04T16:09:51.780Z"
  },
  "error": null
}
```

**Error Response (400 Bad Request):**
```json
{
  "success": false,
  "data": null,
  "error": {
    "message": "Title is required and must be a non-empty string."
  }
}
```

**Rate Limit Error (429 Too Many Requests):**
```json
{
  "success": false,
  "data": null,
  "error": {
    "message": "Rate limit exceeded: You can create at most 5 notes per minute."
  }
}
```

---

### 2. Get All Notes
**GET** `/notes`

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "1",
      "title": "Meeting Notes",
      "content": "Discussed hiring plan and deadlines",
      "created_at": "2026-02-04T16:09:51.780Z",
      "updated_at": "2026-02-04T16:10:48.493Z"
    }
  ],
  "error": null
}
```

**Notes:**
- Returns an array of all notes
- Sorted by most recently updated first (`updated_at` descending)
- Returns empty array `[]` if no notes exist

---

### 3. Update a Note
**PUT** `/notes/:id`

**Request Body (partial updates allowed):**
```json
{
  "title": "Updated Meeting Notes"
}
```
or
```json
{
  "content": "Updated content"
}
```
or both:
```json
{
  "title": "Updated Title",
  "content": "Updated Content"
}
```

**Rules:**
- Partial updates allowed (only `title`, only `content`, or both)
- Extra spaces are automatically trimmed
- Empty strings are rejected
- If update does NOT change anything → returns meaningful message
- `updated_at` is automatically updated on successful change

**Response (200 OK) - When updated:**
```json
{
  "success": true,
  "data": {
    "id": "1",
    "title": "Updated Meeting Notes",
    "content": "Discussed hiring plan and deadlines",
    "created_at": "2026-02-04T16:09:51.780Z",
    "updated_at": "2026-02-04T16:10:48.493Z"
  },
  "error": null
}
```

**Response (200 OK) - When no changes detected:**
```json
{
  "success": true,
  "data": {
    "id": "1",
    "title": "Updated Meeting Notes",
    "content": "Discussed hiring plan and deadlines",
    "created_at": "2026-02-04T16:09:51.780Z",
    "updated_at": "2026-02-04T16:10:48.493Z"
  },
  "message": "No changes detected",
  "error": null
}
```

**Error Response (404 Not Found):**
```json
{
  "success": false,
  "data": null,
  "error": {
    "message": "Note not found."
  }
}
```

---

### 4. Search Notes
**GET** `/notes/search?q=meeting`

**Query Parameters:**
- `q` (required) - Search query string

**Rules:**
- Searches in both `title` and `content`
- Case-insensitive matching
- Extra spaces in query are ignored (trimmed)
- Partial matching allowed (e.g., `"meet"` matches `"meeting"`)
- If query is empty or only spaces → returns error
- Results sorted by most recently updated first

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "1",
      "title": "Meeting Notes",
      "content": "Discussed hiring plan and deadlines",
      "created_at": "2026-02-04T16:09:51.780Z",
      "updated_at": "2026-02-04T16:10:48.493Z"
    }
  ],
  "error": null
}
```

**Error Response (400 Bad Request):**
```json
{
  "success": false,
  "data": null,
  "error": {
    "message": "Search query must be a non-empty string."
  }
}
```

---

## Testing

Run the test script to verify endpoints work correctly:

```bash
node test-api.js
```

Make sure the server is running first (`npm start`).

## Project Structure

```
notes_api/
├── package.json
├── README.md
├── test-api.js
└── src/
    ├── server.js              # Server entry point
    ├── app.js                 # Express app configuration
    ├── routes/
    │   └── notesRoutes.js     # Route definitions
    ├── controllers/
    │   └── notesController.js # HTTP request handlers
    ├── services/
    │   └── notesService.js    # Business logic layer
    ├── repositories/
    │   └── notesRepository.js # Data access layer (in-memory)
    ├── middleware/
    │   ├── rateLimiter.js     # Rate limiting middleware
    │   ├── errorHandler.js    # Central error handler
    │   └── notFoundHandler.js # 404 handler
    └── utils/
        ├── apiError.js        # Custom error class
        ├── validation.js      # Validation utilities
        └── response.js        # Response formatting
```

## Architecture

The code is organized into layers:

- **Routes** - Define endpoints
- **Controllers** - Handle HTTP requests/responses
- **Services** - Business logic
- **Repositories** - Data access (currently in-memory, can be swapped for a database later)

This makes it easier to test and maintain. The repository layer can be replaced with a database without changing the rest of the code.

## Rate Limiting

Rate limiting is IP-based and stored in memory:
- Limit: 5 note creations per minute per IP
- Returns 429 error when exceeded

Note: For production, you'd want to use Redis or similar for distributed rate limiting.

## Data Model

Each note has:
- `id` - unique identifier (auto-generated)
- `title` - note title (required)
- `content` - note content (required)
- `created_at` - timestamp when created
- `updated_at` - timestamp when last updated

## Technology Stack

- Node.js
- Express.js
- In-memory storage (no database needed)

## Requirements Met

All assignment requirements have been implemented:
- POST /notes with validation and rate limiting
- GET /notes sorted by updated_at
- PUT /notes/:id with partial updates
- GET /notes/search with case-insensitive search
- Rate limiting (5 per minute)
- Input validation and trimming
- Error handling

## Dependencies

- `express` ^4.19.2
- `nodemon` ^3.1.0 (dev dependency)

## Notes

- Currently uses in-memory storage. To add a database, just replace the repository file.
- Rate limiting is in-memory. For production, use Redis or similar.
- All endpoints return consistent JSON responses.
