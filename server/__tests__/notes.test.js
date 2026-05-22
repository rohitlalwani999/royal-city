const request = require('supertest');
const app = require('../app');

describe('Notes API - CRUD Operations', () => {
    // Clear all notes before each test to ensure clean state
    beforeEach(async () => {
        await request(app).delete('/api/v1/notes');
    });

    // Clean up after all tests to prevent Jest from hanging
    afterAll((done) => {
        // Give time for any pending operations to complete
        setTimeout(() => {
            done();
        }, 500);
    });

    describe('POST /api/v1/notes - Create Note', () => {
        it('should create a new note with valid data', async () => {
            const noteData = {
                title: 'Test Note',
                content: 'This is a test note'
            };

            const response = await request(app)
                .post('/api/v1/notes')
                .send(noteData)
                .expect('Content-Type', /json/)
                .expect(201);

            expect(response.body.success).toBe(true);
            expect(response.body.message).toBe('Note created successfully');
            expect(response.body.data).toHaveProperty('id');
            expect(response.body.data.title).toBe(noteData.title);
            expect(response.body.data.content).toBe(noteData.content);
            expect(response.body.data).toHaveProperty('createdAt');
            expect(response.body.data).toHaveProperty('updatedAt');
        });

        it('should return 400 if title is missing', async () => {
            const noteData = {
                content: 'This is a test note'
            };

            const response = await request(app)
                .post('/api/v1/notes')
                .send(noteData)
                .expect('Content-Type', /json/)
                .expect(400);

            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe('Please provide both title and content');
        });

        it('should return 400 if content is missing', async () => {
            const noteData = {
                title: 'Test Note'
            };

            const response = await request(app)
                .post('/api/v1/notes')
                .send(noteData)
                .expect('Content-Type', /json/)
                .expect(400);

            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe('Please provide both title and content');
        });

        it('should return 400 if both title and content are missing', async () => {
            const response = await request(app)
                .post('/api/v1/notes')
                .send({})
                .expect('Content-Type', /json/)
                .expect(400);

            expect(response.body.success).toBe(false);
        });
    });

    describe('GET /api/v1/notes - Get All Notes', () => {
        it('should return an empty array when no notes exist', async () => {
            const response = await request(app)
                .get('/api/v1/notes')
                .expect('Content-Type', /json/)
                .expect(200);

            expect(response.body.success).toBe(true);
            expect(response.body.count).toBe(0);
            expect(response.body.data).toEqual([]);
        });

        it('should return all notes when notes exist', async () => {
            // Create test notes
            await request(app).post('/api/v1/notes').send({
                title: 'Note 1',
                content: 'Content 1'
            });
            await request(app).post('/api/v1/notes').send({
                title: 'Note 2',
                content: 'Content 2'
            });

            const response = await request(app)
                .get('/api/v1/notes')
                .expect('Content-Type', /json/)
                .expect(200);

            expect(response.body.success).toBe(true);
            expect(response.body.count).toBe(2);
            expect(response.body.data).toHaveLength(2);
            expect(response.body.data[0].title).toBe('Note 1');
            expect(response.body.data[1].title).toBe('Note 2');
        });
    });

    describe('GET /api/v1/notes/:id - Get Note by ID', () => {
        it('should return a specific note by ID', async () => {
            // Create a note
            const createResponse = await request(app)
                .post('/api/v1/notes')
                .send({
                    title: 'Specific Note',
                    content: 'Specific Content'
                });

            const noteId = createResponse.body.data.id;

            const response = await request(app)
                .get(`/api/v1/notes/${noteId}`)
                .expect('Content-Type', /json/)
                .expect(200);

            expect(response.body.success).toBe(true);
            expect(response.body.data.id).toBe(noteId);
            expect(response.body.data.title).toBe('Specific Note');
            expect(response.body.data.content).toBe('Specific Content');
        });

        it('should return 404 if note does not exist', async () => {
            const response = await request(app)
                .get('/api/v1/notes/9999')
                .expect('Content-Type', /json/)
                .expect(404);

            expect(response.body.success).toBe(false);
            expect(response.body.message).toContain('not found');
        });
    });

    describe('PUT /api/v1/notes/:id - Update Note', () => {
        it('should update a note with valid data', async () => {
            // Create a note
            const createResponse = await request(app)
                .post('/api/v1/notes')
                .send({
                    title: 'Original Title',
                    content: 'Original Content'
                });

            const noteId = createResponse.body.data.id;

            // Update the note
            const updateData = {
                title: 'Updated Title',
                content: 'Updated Content'
            };

            const response = await request(app)
                .put(`/api/v1/notes/${noteId}`)
                .send(updateData)
                .expect('Content-Type', /json/)
                .expect(200);

            expect(response.body.success).toBe(true);
            expect(response.body.message).toBe('Note updated successfully');
            expect(response.body.data.id).toBe(noteId);
            expect(response.body.data.title).toBe(updateData.title);
            expect(response.body.data.content).toBe(updateData.content);
            expect(response.body.data.updatedAt).not.toBe(createResponse.body.data.updatedAt);
        });

        it('should update only title when only title is provided', async () => {
            // Create a note
            const createResponse = await request(app)
                .post('/api/v1/notes')
                .send({
                    title: 'Original Title',
                    content: 'Original Content'
                });

            const noteId = createResponse.body.data.id;

            // Update only title
            const response = await request(app)
                .put(`/api/v1/notes/${noteId}`)
                .send({ title: 'New Title Only' })
                .expect(200);

            expect(response.body.data.title).toBe('New Title Only');
            expect(response.body.data.content).toBe('Original Content');
        });

        it('should update only content when only content is provided', async () => {
            // Create a note
            const createResponse = await request(app)
                .post('/api/v1/notes')
                .send({
                    title: 'Original Title',
                    content: 'Original Content'
                });

            const noteId = createResponse.body.data.id;

            // Update only content
            const response = await request(app)
                .put(`/api/v1/notes/${noteId}`)
                .send({ content: 'New Content Only' })
                .expect(200);

            expect(response.body.data.title).toBe('Original Title');
            expect(response.body.data.content).toBe('New Content Only');
        });

        it('should return 404 if note does not exist', async () => {
            const response = await request(app)
                .put('/api/v1/notes/9999')
                .send({
                    title: 'Updated Title',
                    content: 'Updated Content'
                })
                .expect('Content-Type', /json/)
                .expect(404);

            expect(response.body.success).toBe(false);
            expect(response.body.message).toContain('not found');
        });
    });

    describe('DELETE /api/v1/notes/:id - Delete Note', () => {
        it('should delete a specific note', async () => {
            // Create a note
            const createResponse = await request(app)
                .post('/api/v1/notes')
                .send({
                    title: 'Note to Delete',
                    content: 'This will be deleted'
                });

            const noteId = createResponse.body.data.id;

            // Delete the note
            const response = await request(app)
                .delete(`/api/v1/notes/${noteId}`)
                .expect('Content-Type', /json/)
                .expect(200);

            expect(response.body.success).toBe(true);
            expect(response.body.message).toBe('Note deleted successfully');
            expect(response.body.data.id).toBe(noteId);

            // Verify note is deleted
            await request(app)
                .get(`/api/v1/notes/${noteId}`)
                .expect(404);
        });

        it('should return 404 if note does not exist', async () => {
            const response = await request(app)
                .delete('/api/v1/notes/9999')
                .expect('Content-Type', /json/)
                .expect(404);

            expect(response.body.success).toBe(false);
            expect(response.body.message).toContain('not found');
        });

        it('should decrease total notes count after deletion', async () => {
            // Create two notes
            await request(app).post('/api/v1/notes').send({
                title: 'Note 1',
                content: 'Content 1'
            });
            const note2 = await request(app).post('/api/v1/notes').send({
                title: 'Note 2',
                content: 'Content 2'
            });

            // Check initial count
            let allNotes = await request(app).get('/api/v1/notes');
            expect(allNotes.body.count).toBe(2);

            // Delete one note
            await request(app).delete(`/api/v1/notes/${note2.body.data.id}`);

            // Check count after deletion
            allNotes = await request(app).get('/api/v1/notes');
            expect(allNotes.body.count).toBe(1);
        });
    });

    describe('DELETE /api/v1/notes - Delete All Notes', () => {
        it('should delete all notes', async () => {
            // Create multiple notes
            await request(app).post('/api/v1/notes').send({
                title: 'Note 1',
                content: 'Content 1'
            });
            await request(app).post('/api/v1/notes').send({
                title: 'Note 2',
                content: 'Content 2'
            });
            await request(app).post('/api/v1/notes').send({
                title: 'Note 3',
                content: 'Content 3'
            });

            // Verify notes exist
            let allNotes = await request(app).get('/api/v1/notes');
            expect(allNotes.body.count).toBe(3);

            // Delete all notes
            const response = await request(app)
                .delete('/api/v1/notes')
                .expect('Content-Type', /json/)
                .expect(200);

            expect(response.body.success).toBe(true);
            expect(response.body.message).toContain('All notes deleted successfully');

            // Verify all notes are deleted
            allNotes = await request(app).get('/api/v1/notes');
            expect(allNotes.body.count).toBe(0);
            expect(allNotes.body.data).toEqual([]);
        });

        it('should handle deleting when no notes exist', async () => {
            const response = await request(app)
                .delete('/api/v1/notes')
                .expect('Content-Type', /json/)
                .expect(200);

            expect(response.body.success).toBe(true);
        });
    });

    describe('Integration Tests - Complete Flow', () => {
        it('should handle complete CRUD lifecycle', async () => {
            // 1. Create
            const createResponse = await request(app)
                .post('/api/v1/notes')
                .send({
                    title: 'Lifecycle Note',
                    content: 'Testing complete lifecycle'
                })
                .expect(201);

            const noteId = createResponse.body.data.id;
            expect(createResponse.body.success).toBe(true);

            // 2. Read
            const readResponse = await request(app)
                .get(`/api/v1/notes/${noteId}`)
                .expect(200);

            expect(readResponse.body.data.title).toBe('Lifecycle Note');

            // 3. Update
            const updateResponse = await request(app)
                .put(`/api/v1/notes/${noteId}`)
                .send({
                    title: 'Updated Lifecycle Note',
                    content: 'Updated content'
                })
                .expect(200);

            expect(updateResponse.body.data.title).toBe('Updated Lifecycle Note');

            // 4. Delete
            await request(app)
                .delete(`/api/v1/notes/${noteId}`)
                .expect(200);

            // 5. Verify deletion
            await request(app)
                .get(`/api/v1/notes/${noteId}`)
                .expect(404);
        });

        it('should handle multiple concurrent operations', async () => {
            // Create multiple notes concurrently
            const promises = [];
            for (let i = 1; i <= 5; i++) {
                promises.push(
                    request(app).post('/api/v1/notes').send({
                        title: `Concurrent Note ${i}`,
                        content: `Content ${i}`
                    })
                );
            }

            await Promise.all(promises);

            // Verify all notes were created
            const response = await request(app).get('/api/v1/notes');
            expect(response.body.count).toBe(5);
        });
    });
});
