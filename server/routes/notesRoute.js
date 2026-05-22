const express = require('express');
const {
    createNote,
    getAllNotes,
    getNoteById,
    updateNote,
    deleteNote,
    deleteAllNotes
} = require('../controllers/notesController');

const router = express.Router();

// Create a new note
router.route('/notes').post(createNote);

// Get all notes
router.route('/notes').get(getAllNotes);

// Delete all notes (utility)
router.route('/notes').delete(deleteAllNotes);

// Get, update, or delete a specific note by ID
router.route('/notes/:id')
    .get(getNoteById)
    .put(updateNote)
    .delete(deleteNote);

module.exports = router;