CREATE DATABASE IF NOT EXISTS miniclinic CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE miniclinic;

DROP TABLE IF EXISTS appointments, doctors, specialties, users;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  role ENUM('admin') NOT NULL DEFAULT 'admin',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE specialties (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT
) ENGINE=InnoDB;

CREATE TABLE doctors (
  id INT AUTO_INCREMENT PRIMARY KEY,
  specialty_id INT NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  phone VARCHAR(15),
  photo VARCHAR(255),
  description TEXT,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (specialty_id) REFERENCES specialties(id)
) ENGINE=InnoDB;

CREATE TABLE appointments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code CHAR(8) NOT NULL UNIQUE,
  doctor_id INT NOT NULL,
  patient_name VARCHAR(100) NOT NULL,
  patient_phone VARCHAR(15) NOT NULL,
  appt_date DATE NOT NULL,
  appt_time TIME NOT NULL,
  note VARCHAR(500),
  status ENUM('pending','approved','cancelled') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  -- lịch đã hủy có active_slot = NULL nên không chiếm chỗ trong khóa UNIQUE
  active_slot TINYINT AS (IF(status = 'cancelled', NULL, 1)) STORED,
  UNIQUE KEY uq_slot (doctor_id, appt_date, appt_time, active_slot),
  KEY idx_phone (patient_phone),
  FOREIGN KEY (doctor_id) REFERENCES doctors(id)
) ENGINE=InnoDB;
