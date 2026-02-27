const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mysql = require('mysql2');

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database connection
const db = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'blood_donation'
});

db.connect((err) => {
  if (err) {
    console.error('Database connection failed:', err);
  } else {
    console.log('Connected to MySQL database');
    
    // Create tables if they don't exist
    createTables();
  }
});

// Create tables function
function createTables() {
  const usersTable = `
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      email VARCHAR(255) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      role ENUM('donor', 'hospital') NOT NULL,
      name VARCHAR(255),
      phone VARCHAR(20),
      address TEXT,
      blood_type VARCHAR(10),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;

  const requestsTable = `
    CREATE TABLE IF NOT EXISTS blood_requests (
      id INT AUTO_INCREMENT PRIMARY KEY,
      hospital_id INT NOT NULL,
      patient_name VARCHAR(255),
      blood_type VARCHAR(10) NOT NULL,
      units INT NOT NULL,
      urgency ENUM('normal', 'urgent', 'emergency') DEFAULT 'normal',
      status ENUM('pending', 'accepted', 'completed', 'cancelled') DEFAULT 'pending',
      request_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (hospital_id) REFERENCES users(id)
    )
  `;

  const donationsTable = `
    CREATE TABLE IF NOT EXISTS donations (
      id INT AUTO_INCREMENT PRIMARY KEY,
      donor_id INT NOT NULL,
      request_id INT,
      hospital_id INT NOT NULL,
      donation_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      status ENUM('scheduled', 'completed', 'cancelled') DEFAULT 'scheduled',
      FOREIGN KEY (donor_id) REFERENCES users(id),
      FOREIGN KEY (hospital_id) REFERENCES users(id),
      FOREIGN KEY (request_id) REFERENCES blood_requests(id)
    )
  `;

  db.query(usersTable, (err) => {
    if (err) console.error('Error creating users table:', err);
    else console.log('Users table ready');
  });

  db.query(requestsTable, (err) => {
    if (err) console.error('Error creating requests table:', err);
    else console.log('Blood requests table ready');
  });

  db.query(donationsTable, (err) => {
    if (err) console.error('Error creating donations table:', err);
    else console.log('Donations table ready');
  });
}

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/donor', require('./routes/donorRoutes'));
app.use('/api/hospital', require('./routes/hospitalRoutes'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});