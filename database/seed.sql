-- Sample Seed Data for Library Management System
-- Run this after creating the schema

-- Insert sample students
INSERT INTO students (name, class, photo_url, video_url) VALUES
('John Doe', 'Class 10A', '/uploads/sample-photo-1.jpg', '/uploads/sample-video-1.mp4'),
('Jane Smith', 'Class 10B', '/uploads/sample-photo-2.jpg', NULL),
('Mike Johnson', 'Class 11A', NULL, '/uploads/sample-video-2.mp4'),
('Sarah Williams', 'Class 11B', '/uploads/sample-photo-3.jpg', '/uploads/sample-video-3.mp4'),
('David Brown', 'Class 12A', NULL, NULL);

-- Insert sample books
INSERT INTO books (name, author, publication, year) VALUES
('The Great Gatsby', 'F. Scott Fitzgerald', 'Scribner', '1925-04-10'),
('To Kill a Mockingbird', 'Harper Lee', 'J.B. Lippincott & Co.', '1960-07-11'),
('1984', 'George Orwell', 'Secker & Warburg', '1949-06-08'),
('Pride and Prejudice', 'Jane Austen', 'T. Egerton', '1813-01-28'),
('The Catcher in the Rye', 'J.D. Salinger', 'Little, Brown and Company', '1951-07-16'),
('Lord of the Flies', 'William Golding', 'Faber and Faber', '1954-09-17'),
('Animal Farm', 'George Orwell', 'Secker & Warburg', '1945-08-17'),
('Brave New World', 'Aldous Huxley', 'Chatto & Windus', '1932-01-01');

-- Insert sample library records (relationships)
INSERT INTO library (student_id, book_id, start_date, end_date) VALUES
(1, 1, '2024-01-15', '2024-02-15'),
(1, 2, '2024-02-20', '2024-03-20'),
(2, 3, '2024-01-10', '2024-02-10'),
(2, 4, '2024-03-01', '2024-04-01'),
(3, 5, '2024-01-20', '2024-02-20'),
(3, 6, '2024-02-25', '2024-03-25'),
(4, 7, '2024-01-05', '2024-02-05'),
(4, 8, '2024-02-10', '2024-03-10'),
(5, 1, '2024-03-15', '2024-04-15'),
(5, 3, '2024-04-01', '2024-05-01');

-- Verify data
SELECT 'Students inserted: ' || COUNT(*) FROM students;
SELECT 'Books inserted: ' || COUNT(*) FROM books;
SELECT 'Library records inserted: ' || COUNT(*) FROM library;

