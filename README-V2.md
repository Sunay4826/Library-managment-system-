# Modern Library Management System

A complete, modern full-stack web application for managing a library system with students, books, and borrowing transactions.

## 🚀 Tech Stack

**Frontend:**
- React 18 (Functional Components + Hooks)
- Vite (Ultra-fast build tool)
- React Router DOM (Routing)
- React Icons (Beautiful icons)
- React Toastify (Notifications)
- Axios (API communication)
- Modern CSS (Clean, responsive design)

**Backend:**
- Node.js + Express
- PostgreSQL (Database)
- Sequelize (ORM)
- Multer (File uploads)

## ✨ Features

### Dashboard
- Statistics cards showing:
  - Total Students
  - Total Books
  - Books Currently Borrowed
  - Available Books
- Clickable cards to navigate to respective sections

### Student Management
- ✅ Add/Edit/Delete students
- ✅ Photo and video uploads
- ✅ Search functionality
- ✅ Pagination
- ✅ Modern modal dialogs

### Book Management
- ✅ Add/Edit/Delete books
- ✅ Category/Genre field
- ✅ Publication year
- ✅ Availability status (Available/Borrowed)
- ✅ Search by name, author, or category
- ✅ Pagination

### Borrow Management
- ✅ Borrow books (links students to books)
- ✅ Return books functionality
- ✅ Status tracking (Borrowed/Returned)
- ✅ Automatic book availability updates
- ✅ View all borrowing transactions
- ✅ Search and pagination

## 📁 Project Structure

```
.
├── client/                 # React Frontend (Vite)
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/     # Layout components (Sidebar, Navbar)
│   │   │   ├── pages/      # Page components (Dashboard, Students, Books, Borrow)
│   │   │   └── common/     # Reusable components (Modal)
│   │   ├── services/       # API service layer
│   │   ├── styles/         # CSS files
│   │   ├── App.jsx         # Main app component with routing
│   │   └── main.jsx        # Entry point
│   ├── vite.config.js      # Vite configuration
│   └── package.json
├── server/                 # Express Backend
│   ├── config/            # Database and multer config
│   ├── controllers/       # Route controllers
│   ├── models/            # Sequelize models
│   ├── routes/            # API routes
│   ├── uploads/           # Uploaded files
│   └── index.js           # Server entry point
├── database/              # Database scripts
│   └── schema-v2.sql      # Updated schema
└── README-V2.md           # This file
```

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v14+)
- PostgreSQL (v12+)
- npm or yarn

### Step 1: Install Dependencies

**Root:**
```bash
npm install
```

**Backend:**
```bash
cd server
npm install
```

**Frontend:**
```bash
cd client
npm install
```

### Step 2: Database Setup

1. **Create PostgreSQL database:**
```bash
psql -U postgres
CREATE DATABASE library_db;
\q
```

2. **Update environment variables:**
Create `server/.env` file:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=library_db
DB_USER=postgres
DB_PASSWORD=your_password

PORT=5001
NODE_ENV=development

UPLOAD_DIR=uploads
```

3. **Run schema (optional - Sequelize will create tables):**
```bash
psql -U postgres -d library_db -f database/schema-v2.sql
```

### Step 3: Start the Application

**Option 1: Run separately**

Terminal 1 - Backend:
```bash
cd server
npm run dev
```

Terminal 2 - Frontend:
```bash
cd client
npm run dev
```

**Option 2: Run together (from root)**
```bash
npm run dev
```

### Step 4: Access the Application

- Frontend: http://localhost:3000
- Backend API: http://localhost:5001

## 📡 API Endpoints

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics

### Students
- `GET /api/students` - Get all students (paginated, searchable)
- `GET /api/students/:id` - Get single student
- `POST /api/students` - Create student (with file uploads)
- `PUT /api/students/:id` - Update student
- `DELETE /api/students/:id` - Delete student

### Books
- `GET /api/books` - Get all books (paginated, searchable)
- `GET /api/books/available` - Get available books only
- `GET /api/books/:id` - Get single book
- `POST /api/books` - Create book
- `PUT /api/books/:id` - Update book
- `DELETE /api/books/:id` - Delete book

### Borrow Records
- `GET /api/borrow` - Get all borrow records (paginated, searchable)
- `GET /api/borrow/:id` - Get single record
- `POST /api/borrow` - Create borrow record
- `PUT /api/borrow/:id` - Update borrow record
- `POST /api/borrow/:id/return` - Return a book
- `DELETE /api/borrow/:id` - Delete borrow record

## 🗄️ Database Schema

### students
- id (PK)
- name
- class
- photo_url
- video_url
- created_at
- updated_at

### books
- id (PK)
- name
- author
- category
- publication_year
- is_available (boolean)
- created_at
- updated_at

### borrow_records
- id (PK)
- student_id (FK → students)
- book_id (FK → books)
- borrow_date
- return_date
- status (enum: 'borrowed', 'returned')
- created_at
- updated_at

## 🎨 UI Features

- **Modern Dashboard Design** - Clean, professional admin panel style
- **Sidebar Navigation** - Easy navigation between sections
- **Responsive Layout** - Works on desktop and tablet
- **Modal Dialogs** - For adding/editing records
- **Toast Notifications** - Success and error messages
- **Status Badges** - Visual indicators for book availability
- **Search & Pagination** - On all data tables
- **Loading States** - User feedback during operations

## 🔄 Key Functionality

### Book Availability Management
- When a book is borrowed → `is_available` = false
- When returned → `is_available` = true
- Only available books show in borrow dropdown

### Status Tracking
- Borrow records have status: 'borrowed' or 'returned'
- Return button only shows for borrowed books
- Automatic status updates

## 🚀 Performance

- **Vite** - Lightning-fast development server
- **Hot Module Replacement** - Instant updates
- **Optimized Builds** - Production-ready bundles
- **Efficient Queries** - Database indexes for performance

## 📝 Notes

- File uploads stored in `server/uploads/`
- Environment variables in `server/.env`
- Database auto-syncs on server start (development)
- All API responses include proper error handling

## 🐛 Troubleshooting

**Database connection error:**
- Check PostgreSQL is running
- Verify credentials in `.env`
- Ensure database exists

**Port conflicts:**
- Backend: Change PORT in `.env`
- Frontend: Update vite.config.js port

**Frontend not loading:**
- Check if backend is running on port 5001
- Check browser console for errors
- Verify API proxy in vite.config.js

## 📄 License

This project is for educational purposes.

---

Built with ❤️ using React, Node.js, and PostgreSQL

