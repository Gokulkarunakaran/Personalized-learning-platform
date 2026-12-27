# AI-Based Personalized Learning Platform

A full-stack learning platform where students add study notes,
ask questions from their notes with evidence, and take an
adaptive quiz that changes level based on their answers.

## Features
- Add and save study notes in MySQL
- Ask questions and get answers with evidence from notes
- Adaptive quiz: correct answers raise the level,
  wrong answers lower it
- Progress score and progress bar

## Tech Stack
- Frontend: HTML, CSS, JavaScript
- Backend: Node.js, Express
- Database: MySQL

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