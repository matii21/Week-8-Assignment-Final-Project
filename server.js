const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Database connection
const db = require('./config/database');

// Test database connection
db.getConnection((err, connection) => {
    if (err) {
        console.error('Database connection failed: ', err);
        return;
    }
    console.log('Connected to MySQL database');
    connection.release();
});

// Routes
app.use('/api/books', require('./routes/books'));
app.use('/api/members', require('./routes/members'));
app.use('/api/borrowings', require('./routes/borrowings'));

// Home route
app.get('/', (req, res) => {
    res.json({
        message: 'Library Management System API',
        endpoints: {
            books: '/api/books',
            members: '/api/members',
            borrowings: '/api/borrowings'
        }
    });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});