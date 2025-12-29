# Library Management System

A full-stack CRUD web application for managing Students, Books, and Library records (relationships between students and books).

## Tech Stack

- **Frontend**: React 18 (Functional Components + Hooks)
- **Backend**: Node.js with Express
- **Database**: PostgreSQL
- **ORM**: Sequelize
- **File Upload**: Multer
- **HTTP Client**: Axios

## Features

### 1. Student Module
- Create, Read, Update, Delete students
- Upload photo and video files
- Search and pagination
- Form validation

### 2. Book Module
- Create, Read, Update, Delete books
- Date picker for publication year
- Search and pagination
- Form validation

### 3. Library Module
- Create, Read, Update, Delete library records
- Link students with books
- Date range selection (start date and end date)
- Dropdown selection for students and books
- Search and pagination

## Project Structure

```
.
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── services/      # API service layer
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
├── server/                 # Express backend
│   ├── config/            # Database and multer config
│   ├── controllers/       # Route controllers
│   ├── models/            # Sequelize models
│   ├── routes/            # API routes
│   ├── uploads/           # Uploaded files (created automatically)
│   ├── index.js           # Server entry point
│   └── package.json
├── database/              # Database scripts
│   ├── schema.sql        # Database schema
│   └── seed.sql          # Sample data
└── README.md
```

## Prerequisites

Before running this application, make sure you have the following installed:

1. **Node.js** (v14 or higher)
2. **PostgreSQL** (v12 or higher)
3. **npm** (comes with Node.js)

## Installation & Setup

### Step 1: Clone/Download the Project

Navigate to the project directory:
```bash
cd "untitled folder"
```

### Step 2: Install Dependencies

Install root dependencies:
```bash
npm install
```

Install server dependencies:
```bash
cd server
npm install
```

Install client dependencies:
```bash
cd ../client
npm install
```

Or use the convenience script:
```bash
npm run install-all
```

### Step 3: Set Up PostgreSQL Database

1. **Create PostgreSQL Database**:
   ```bash
   # Login to PostgreSQL
   psql -U postgres

   # Create database
   CREATE DATABASE library_db;

   # Exit PostgreSQL
   \q
   ```

2. **Run Schema** (Optional - Sequelize will create tables automatically):
   ```bash
   psql -U postgres -d library_db -f database/schema.sql
   ```

3. **Seed Sample Data** (Optional):
   ```bash
   psql -U postgres -d library_db -f database/seed.sql
   ```

### Step 4: Configure Environment Variables

1. **Create `.env` file in the `server` directory**:
   ```bash
   cd server
   cp .env.example .env
   ```

2. **Edit `.env` file** with your database credentials:
   ```env
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=library_db
   DB_USER=postgres
   DB_PASSWORD=your_password_here

   PORT=5000
   NODE_ENV=development

   UPLOAD_DIR=uploads
   ```

### Step 5: Start the Application

#### Option 1: Run Both Server and Client Together (Recommended)

From the root directory:
```bash
npm run dev
```

This will start:
- Backend server on `http://localhost:5000`
- Frontend React app on `http://localhost:3000`

#### Option 2: Run Separately

**Terminal 1 - Start Backend Server**:
```bash
cd server
npm run dev
```

**Terminal 2 - Start Frontend Client**:
```bash
cd client
npm start
```

### Step 6: Access the Application

Open your browser and navigate to:
```
http://localhost:3000
```

## API Endpoints

### Students
- `GET /api/students` - Get all students (with pagination and search)
- `GET /api/students/:id` - Get single student
- `POST /api/students` - Create student (with file uploads)
- `PUT /api/students/:id` - Update student
- `DELETE /api/students/:id` - Delete student

### Books
- `GET /api/books` - Get all books (with pagination and search)
- `GET /api/books/:id` - Get single book
- `POST /api/books` - Create book
- `PUT /api/books/:id` - Update book
- `DELETE /api/books/:id` - Delete book

### Library
- `GET /api/library` - Get all library records (with pagination and search)
- `GET /api/library/:id` - Get single library record
- `POST /api/library` - Create library record
- `PUT /api/library/:id` - Update library record
- `DELETE /api/library/:id` - Delete library record

### Query Parameters
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10)
- `search` - Search term

## Database Schema

### Students Table
```sql
- id (PK, SERIAL)
- name (VARCHAR)
- class (VARCHAR)
- photo_url (VARCHAR)
- video_url (VARCHAR)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

### Books Table
```sql
- id (PK, SERIAL)
- name (VARCHAR)
- author (VARCHAR)
- publication (VARCHAR)
- year (DATE)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

### Library Table
```sql
- id (PK, SERIAL)
- student_id (FK -> students.id)
- book_id (FK -> books.id)
- start_date (DATE)
- end_date (DATE)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

## File Uploads

- Uploaded files are stored in `server/uploads/` directory
- Supported image formats: JPEG, JPG, PNG, GIF
- Supported video formats: MP4, MPEG, QuickTime, AVI
- Maximum file size: 50MB per file
- Files are accessible via: `http://localhost:5000/uploads/filename`

## Troubleshooting

### Database Connection Issues
- Ensure PostgreSQL is running
- Verify database credentials in `.env` file
- Check if database `library_db` exists

### Port Already in Use
- Change `PORT` in server `.env` file
- Or kill the process using the port:
  ```bash
  # For macOS/Linux
  lsof -ti:5000 | xargs kill
  lsof -ti:3000 | xargs kill
  ```

### File Upload Issues
- Ensure `server/uploads/` directory exists (created automatically)
- Check file permissions
- Verify file size is under 50MB

### CORS Issues
- Ensure backend server is running on port 5000
- Check `proxy` setting in `client/package.json`

## Development Notes

- The application uses Sequelize's `sync({ alter: true })` which automatically creates/updates tables
- File uploads use Multer middleware
- Frontend uses React functional components with hooks
- All API calls use Axios
- Pagination and search work on all modules
- Form validation is implemented on both frontend and backend

## License

This project is open source and available for educational purposes.

## Support

For issues or questions, please check:
1. Database connection settings
2. Environment variables
3. Node modules installation
4. Port availability

