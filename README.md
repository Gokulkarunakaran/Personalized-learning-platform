# AI-Based Personalized Learning Platform

A full-stack learning platform where students add study notes, ask questions, get answers with evidence from their notes, take an adaptive quiz, and track their progress based on their answers.

## Features
- Add, edit, delete and search notes, saved in MySQL
- Delete confirmation and clear-all notes
- Total note count, with date/time and word count for each note
- Sort notes A-Z, download notes and upload .txt files
- Ask a question and get answers with evidence from notes
- Copy answer
- Adaptive quiz with progress score and progress bar: correct answers raise the level, wrong answers lower it
- Quiz generated from notes
- Dark mode
- Login and Register with secure password hashing
- Separate notes for each user
- Separate login page with Logout; notes, Ask, quiz and progress are shown only after login
- Upload a PDF and save its text as a note
- Add Sample Notes button

## Tech Stack

- Frontend: HTML, CSS, JavaScript
- Backend: Node.js, Express, bcryptjs, multer, pdf-parse
- Database: MySQL
- Version control: Git

## How to Run
1. Create the database and table in MySQL:
   CREATE DATABASE learning_platform;
   USE learning_platform;
   CREATE TABLE notes (
       id INT AUTO_INCREMENT PRIMARY KEY,
       title VARCHAR(255),
       content TEXT
   );
2. In the backend folder, create a .env file:
   DB_PASSWORD=your_mysql_password
3. Install and start the backend:
   npm.cmd install
   node server.js
4. Open frontend/index.html in the browser.
