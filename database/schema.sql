-- Juntos Connect (SDG Connect) Relational Database Schema
-- Compatible with SQLite / PostgreSQL (with minor dialect adjustments)

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('public', 'volunteer', 'donor', 'organization', 'ngo')),
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL,
  city TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS problems (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  sdg INTEGER NOT NULL CHECK (sdg BETWEEN 1 AND 16),
  support TEXT NOT NULL,
  amount_needed INTEGER NOT NULL DEFAULT 0,   -- Amount in Indian Rupees (INR)
  amount_raised INTEGER NOT NULL DEFAULT 0,   -- Amount in Indian Rupees (INR)
  organizer TEXT NOT NULL,
  owner_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  location TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  email TEXT,
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Open' CHECK (status IN ('Open', 'In Action', 'Partnered', 'Resolved')),
  adopted_by TEXT DEFAULT '',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS problem_volunteers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  problem_id TEXT NOT NULL REFERENCES problems(id) ON DELETE CASCADE,
  volunteer_name TEXT NOT NULL,
  joined_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS directory_members (
  id TEXT PRIMARY KEY,
  role TEXT NOT NULL CHECK (role IN ('Volunteer', 'Expert', 'Donor', 'NGO')),
  name TEXT NOT NULL,
  sdg INTEGER NOT NULL CHECK (sdg BETWEEN 1 AND 16),
  skill TEXT NOT NULL,
  city TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  phone TEXT NOT NULL,
  website TEXT DEFAULT ''
);

CREATE TABLE IF NOT EXISTS actions (
  id TEXT PRIMARY KEY,
  problem_id TEXT NOT NULL REFERENCES problems(id) ON DELETE CASCADE,
  by_name TEXT NOT NULL,
  role TEXT NOT NULL,
  rupees INTEGER NOT NULL DEFAULT 0,
  note TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS inquiries (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
