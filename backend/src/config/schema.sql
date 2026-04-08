CREATE DATABASE IF NOT EXISTS temple_run_2d;
USE temple_run_2d;

-- Configs Table
CREATE TABLE IF NOT EXISTS configs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    base_speed FLOAT DEFAULT 5.0,
    max_speed FLOAT DEFAULT 15.0,
    acceleration FLOAT DEFAULT 0.05,
    spawn_frequency INT DEFAULT 2000, -- in ms
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(150),
    device_id VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Game Sessions Table
CREATE TABLE IF NOT EXISTS game_sessions (
    id VARCHAR(255) PRIMARY KEY, -- Using UUID for session
    user_id INT,
    config_id INT,
    start_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    end_time TIMESTAMP NULL,
    is_active BOOLEAN DEFAULT TRUE,
    last_score INT DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (config_id) REFERENCES configs(id) ON DELETE SET NULL
);

-- Scores Table
CREATE TABLE IF NOT EXISTS scores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    session_id VARCHAR(255),
    score INT NOT NULL,
    duration INT, -- total play time in seconds
    difficulty_reached FLOAT,
    achieved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (session_id) REFERENCES game_sessions(id) ON DELETE SET NULL
);

-- Initial Configs
INSERT INTO configs (name, base_speed, max_speed, acceleration, spawn_frequency)
VALUES ('Classic', 5.0, 15.0, 0.05, 2000),
       ('Hard', 8.0, 25.0, 0.1, 1500),
       ('Easy', 3.0, 10.0, 0.02, 3000)
ON DUPLICATE KEY UPDATE id=id;

-- Initial User
INSERT INTO users (id, username, email) 
VALUES (1, 'GamerOne', 'gamer@example.com')
ON DUPLICATE KEY UPDATE id=id;
