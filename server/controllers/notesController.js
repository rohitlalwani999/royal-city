// In-memory storage for notes
let notes = [];
let nextId = 1;

/**
 * @desc    Create a new note
 * @route   POST /api/v1/notes
 * @access  Public
 */
exports.createNote = (req, res) => {
    const { title, content } = req.body;
    
    if (!title || !content) {
        return res.status(400).json({
            success: false,
            message: 'Please provide both title and content'
        });
    }
    
    const newNote = {
        id: nextId++,
        title,
        content,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    notes.push(newNote);
    
    console.log(`[CREATE] New note created with ID: ${newNote.id}`);
    console.log(`Total notes: ${notes.length}`);
    
    res.status(201).json({
        success: true,
        message: 'Note created successfully',
        data: newNote
    });
};

/**
 * @desc    Get all notes
 * @route   GET /api/v1/notes
 * @access  Public
 */
exports.getAllNotes = (req, res) => {
    console.log(`[READ] Fetching all notes. Total: ${notes.length}`);
    
    res.status(200).json({
        success: true,
        count: notes.length,
        data: notes
    });
};

/**
 * @desc    Get a single note by ID
 * @route   GET /api/v1/notes/:id
 * @access  Public
 */
exports.getNoteById = (req, res) => {
    const { id } = req.params;
    const noteId = parseInt(id);
    
    const note = notes.find(n => n.id === noteId);
    
    if (!note) {
        console.log(`[READ] Note with ID ${noteId} not found`);
        return res.status(404).json({
            success: false,
            message: `Note with ID ${noteId} not found`
        });
    }
    
    console.log(`[READ] Fetched note with ID: ${noteId}`);
    
    res.status(200).json({
        success: true,
        data: note
    });
};

/**
 * @desc    Update a note by ID
 * @route   PUT /api/v1/notes/:id
 * @access  Public
 */
exports.updateNote = (req, res) => {
    const { id } = req.params;
    const noteId = parseInt(id);
    const { title, content } = req.body;
    
    const noteIndex = notes.findIndex(n => n.id === noteId);
    
    if (noteIndex === -1) {
        console.log(`[UPDATE] Note with ID ${noteId} not found`);
        return res.status(404).json({
            success: false,
            message: `Note with ID ${noteId} not found`
        });
    }
    
    // Update note fields if provided
    if (title) notes[noteIndex].title = title;
    if (content) notes[noteIndex].content = content;
    notes[noteIndex].updatedAt = new Date().toISOString();
    
    console.log(`[UPDATE] Note with ID ${noteId} updated successfully`);
    
    res.status(200).json({
        success: true,
        message: 'Note updated successfully',
        data: notes[noteIndex]
    });
};

/**
 * @desc    Delete a note by ID
 * @route   DELETE /api/v1/notes/:id
 * @access  Public
 */
exports.deleteNote = (req, res) => {
    const { id } = req.params;
    const noteId = parseInt(id);
    
    const noteIndex = notes.findIndex(n => n.id === noteId);
    
    if (noteIndex === -1) {
        console.log(`[DELETE] Note with ID ${noteId} not found`);
        return res.status(404).json({
            success: false,
            message: `Note with ID ${noteId} not found`
        });
    }
    
    const deletedNote = notes.splice(noteIndex, 1)[0];
    
    console.log(`[DELETE] Note with ID ${noteId} deleted successfully`);
    console.log(`Remaining notes: ${notes.length}`);
    
    res.status(200).json({
        success: true,
        message: 'Note deleted successfully',
        data: deletedNote
    });
};

/**
 * @desc    Delete all notes (utility function)
 * @route   DELETE /api/v1/notes
 * @access  Public
 */
exports.deleteAllNotes = (req, res) => {
    const count = notes.length;
    notes = [];
    nextId = 1;
    
    console.log(`[DELETE ALL] All notes deleted. Total deleted: ${count}`);
    
    res.status(200).json({
        success: true,
        message: `All notes deleted successfully. Total deleted: ${count}`
    });
};
