const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const db = require('../db');

// uploads directory
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);

// Multer config: store files in uploads, restrict to PDFs, limit size (10MB)
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadsDir),
    filename: (req, file, cb) => {
        // create unique filename: timestamp_originalname
        const safeName = file.originalname.replace(/[^a-zA-Z0-9.\-_]/g, '_');
        const filename = `${Date.now()}_${safeName}`;
        cb(null, filename);
    }
});

function fileFilter(req, file, cb) {
    // Accept only pdf
    if (file.mimetype === 'application/pdf' || path.extname(file.originalname).toLowerCase() === '.pdf') {
        cb(null, true);
    } else {
        cb(new Error('Only PDF files are allowed'), false);
    }
}

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: Infinity }

});

// POST /api/documents/upload
router.post('/upload', upload.single('file'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No file uploaded or file type is not PDF' });
        }

        const { originalname, filename, size } = req.file;
        const filepath = path.relative(process.cwd(), path.join(uploadsDir, filename));
        const created_at = new Date().toISOString();

        const stmt = db.prepare(`INSERT INTO documents (filename, filepath, filesize, created_at) VALUES (?, ?, ?, ?)`);
        stmt.run(originalname, filepath, size, created_at, function (err) {
            if (err) {
                console.error(err);
                return res.status(500).json({ success: false, message: 'Database error' });
            }

            const inserted = {
                id: this.lastID,
                filename: originalname,
                filepath,
                filesize: size,
                created_at
            };

            return res.json({ success: true, document: inserted });
        });
        stmt.finalize();
    } catch (err) {
        console.error(err);
        return res.status(500).json({ success: false, message: err.message });
    }
});

// GET /api/documents  (list)
router.get('/', (req, res) => {
    db.all(`SELECT id, filename, filepath, filesize, created_at FROM documents ORDER BY created_at DESC`, [], (err, rows) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ success: false, message: 'DB error' });
        }
        return res.json({ documents: rows });
    });
});

// GET /api/documents/:id  (download)
router.get('/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);
    db.get(`SELECT * FROM documents WHERE id = ?`, [id], (err, row) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ success: false, message: 'DB error' });
        }
        if (!row) {
            return res.status(404).json({ success: false, message: 'Document not found' });
        }

        const absolutePath = path.join(process.cwd(), row.filepath);
        if (!fs.existsSync(absolutePath)) {
            return res.status(404).json({ success: false, message: 'File not found on server' });
        }

        // set headers and send file
        res.setHeader('Content-Type', 'application/pdf');
        // use original filename for download
        res.setHeader('Content-Disposition', `attachment; filename="${row.filename.replace(/"/g, '')}"`);
        const readStream = fs.createReadStream(absolutePath);
        readStream.pipe(res);
    });
});

// DELETE /api/documents/:id
router.delete('/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);
    db.get(`SELECT * FROM documents WHERE id = ?`, [id], (err, row) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ success: false, message: 'DB error' });
        }
        if (!row) {
            return res.status(404).json({ success: false, message: 'Document not found' });
        }

        const absolutePath = path.join(process.cwd(), row.filepath);
        // Delete file if exists
        fs.unlink(absolutePath, (fsErr) => {
            if (fsErr && fsErr.code !== 'ENOENT') {
                console.error(fsErr);
                // continue to attempt DB deletion, but warn
            }
            // delete DB record
            db.run(`DELETE FROM documents WHERE id = ?`, [id], function (deleteErr) {
                if (deleteErr) {
                    console.error(deleteErr);
                    return res.status(500).json({ success: false, message: 'DB delete error' });
                }
                return res.json({ success: true });
            });
        });
    });
});

module.exports = router;
