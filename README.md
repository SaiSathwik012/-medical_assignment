# Patient Document Portal (React + Express)

A full-stack web application that allows users to upload, view, download, and delete PDF documents.  
Backend is built using Node.js + Express.  
Frontend is built using React.  
Database can be SQLite.

------------------------------------------------------------
# FEATURES
------------------------------------------------------------
Frontend:
- Upload PDF files
- List all uploaded files
- Download files
- Delete files
- Display success/error messages

Backend:
- REST API for upload, list, download, delete
- File storage inside backend/uploads/
- Metadata stored in database
- Validates PDF file type

Database:
Stores:
- id
- filename
- filepath
- filesize
- created_at

------------------------------------------------------------
# PROJECT STRUCTURE
------------------------------------------------------------

------------------------------------------------------------
# INSTALLATION AND SETUP
------------------------------------------------------------

1. Clone repository:
    git clone https://github.com/<your-username>/<repo-name>.git

2. Go to backend folder:
    cd backend

3. Install backend dependencies:
    npm install

4. Start backend server:
    npm start

Backend runs at: http://localhost:4000

------------------------------------------------------------
# DATABASE SETUP (CHOOSE ONE)
------------------------------------------------------------

============================================================
OPTION A: SQLITE (DEFAULT)
============================================================
No setup required.
The file backend/data/documents.db is auto-created.

============================================================
OPTION B: MYSQL
============================================================

1. Create database:
    CREATE DATABASE documentsdb;

2. Create table:
    USE documentsdb;
    CREATE TABLE documents (
      id INT AUTO_INCREMENT PRIMARY KEY,
      filename VARCHAR(255),
      filepath VARCHAR(255),
      filesize INT,
      created_at DATETIME
    );

3. Configure backend/db.js:
    const mysql = require("mysql2");
    const db = mysql.createPool({
      host: "localhost",
      user: "root",
      password: "",
      database: "documentsdb"
    });
    module.exports = db;

============================================================
OPTION C: POSTGRESQL
============================================================

1. Create database:
    CREATE DATABASE documentsdb;

2. Create table:
    CREATE TABLE documents (
      id SERIAL PRIMARY KEY,
      filename TEXT,
      filepath TEXT,
      filesize INT,
      created_at TIMESTAMP
    );

3. Configure backend/db.js:
    const { Pool } = require("pg");
    const db = new Pool({
      user: "postgres",
      host: "localhost",
      database: "documentsdb",
      password: "yourpassword",
      port: 5432
    });
    module.exports = db;

------------------------------------------------------------
# RUNNING THE FRONTEND (REACT)
------------------------------------------------------------

1. Go to frontend folder:
    cd ../frontend

2. Install packages:
    npm install

3. Start React:
    npm start

Frontend runs at: http://localhost:3000

------------------------------------------------------------
# API ENDPOINTS
------------------------------------------------------------

1. Upload PDF:
    POST /api/documents/upload

2. List all documents:
    GET /api/documents

3. Download a document:
    GET /api/documents/:id

4. Delete a document:
    DELETE /api/documents/:id

------------------------------------------------------------
# EXAMPLE CURL COMMANDS
------------------------------------------------------------

Upload:
    curl -F "file=@test.pdf" http://localhost:4000/api/documents/upload

List:
    curl http://localhost:4000/api/documents

Download:
    curl -O http://localhost:4000/api/documents/1

Delete:
    curl -X DELETE http://localhost:4000/api/documents/1

------------------------------------------------------------
# TECH STACK
------------------------------------------------------------
Frontend: React
Backend: Node.js, Express
Database: SQLite / MySQL / PostgreSQL
File Uploads: Multer

------------------------------------------------------------
# HOW IT WORKS
------------------------------------------------------------
1. React uploads a PDF using the upload form.
2. Express receives the file and stores it inside backend/uploads/.
3. Metadata is stored in the database.
4. React fetches list from backend and displays it.
5. Users can download or delete documents.

------------------------------------------------------------
# LICENSE
------------------------------------------------------------
MIT License
