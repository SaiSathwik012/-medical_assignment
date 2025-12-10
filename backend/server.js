// backend/server.js
const express = require('express');
const path = require('path');
const cors = require('cors');
const morgan = require('morgan');

const documentsRouter = require('./routes/documents');

const app = express();
const PORT = process.env.PORT || 4000;

// CORS Configuration
app.use(cors({
    origin: 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ❌ REMOVE THESE → THEY BREAK EXPRESS 5
// app.options('*', cors());
// app.options('/*', cors());

// API routes
app.use('/api/documents', documentsRouter);

// simple root
app.get('/', (req, res) => res.json({ message: 'Patient Documents API' }));

app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
});
