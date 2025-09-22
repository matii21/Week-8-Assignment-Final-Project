const db = require('../config/database');

const bookController = {
    // Get all books
    getAllBooks: async (req, res) => {
        try {
            const [books] = await db.execute(`
                SELECT b.*, c.category_name, p.publisher_name, 
                       GROUP_CONCAT(a.author_name) as authors
                FROM books b
                LEFT JOIN categories c ON b.category_id = c.category_id
                LEFT JOIN publishers p ON b.publisher_id = p.publisher_id
                LEFT JOIN book_authors ba ON b.book_id = ba.book_id
                LEFT JOIN authors a ON ba.author_id = a.author_id
                GROUP BY b.book_id
            `);
            res.json(books);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    // Get available books
    getAvailableBooks: async (req, res) => {
        try {
            const [books] = await db.execute(`
                SELECT b.*, c.category_name, p.publisher_name
                FROM books b
                JOIN categories c ON b.category_id = c.category_id
                JOIN publishers p ON b.publisher_id = p.publisher_id
                WHERE b.available_copies > 0
            `);
            res.json(books);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    // Get book by ID
    getBookById: async (req, res) => {
        try {
            const [books] = await db.execute(`
                SELECT b.*, c.category_name, p.publisher_name,
                       GROUP_CONCAT(a.author_name) as authors
                FROM books b
                LEFT JOIN categories c ON b.category_id = c.category_id
                LEFT JOIN publishers p ON b.publisher_id = p.publisher_id
                LEFT JOIN book_authors ba ON b.book_id = ba.book_id
                LEFT JOIN authors a ON ba.author_id = a.author_id
                WHERE b.book_id = ?
                GROUP BY b.book_id
            `, [req.params.id]);
            
            if (books.length === 0) {
                return res.status(404).json({ error: 'Book not found' });
            }
            res.json(books[0]);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    // Create new book
    createBook: async (req, res) => {
        try {
            const { isbn, title, edition, publication_year, publisher_id, category_id, total_copies } = req.body;
            
            const [result] = await db.execute(
                `INSERT INTO books (isbn, title, edition, publication_year, publisher_id, category_id, total_copies, available_copies) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [isbn, title, edition, publication_year, publisher_id, category_id, total_copies, total_copies]
            );
            
            res.status(201).json({ message: 'Book created successfully', bookId: result.insertId });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    // Update book
    updateBook: async (req, res) => {
        try {
            const { title, edition, publication_year, publisher_id, category_id, total_copies } = req.body;
            
            await db.execute(
                `UPDATE books SET title=?, edition=?, publication_year=?, publisher_id=?, category_id=?, total_copies=?
                 WHERE book_id=?`,
                [title, edition, publication_year, publisher_id, category_id, total_copies, req.params.id]
            );
            
            res.json({ message: 'Book updated successfully' });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    // Delete book
    deleteBook: async (req, res) => {
        try {
            await db.execute('DELETE FROM books WHERE book_id = ?', [req.params.id]);
            res.json({ message: 'Book deleted successfully' });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    // Search books
    searchBooks: async (req, res) => {
        try {
            const query = `%${req.params.query}%`;
            const [books] = await db.execute(`
                SELECT b.*, c.category_name, p.publisher_name
                FROM books b
                JOIN categories c ON b.category_id = c.category_id
                JOIN publishers p ON b.publisher_id = p.publisher_id
                WHERE b.title LIKE ? OR b.isbn LIKE ? OR c.category_name LIKE ?
            `, [query, query, query]);
            
            res.json(books);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
};

module.exports = bookController;