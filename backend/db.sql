CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password TEXT NOT NULL,
    rating INTEGER DEFAULT 1000,
    wins INTEGER DEFAULT 0,
    losses INTEGER DEFAULT 0,
    battles INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE rooms (
    id SERIAL PRIMARY KEY,
    room_code VARCHAR(10) UNIQUE NOT NULL,
    room_name VARCHAR(100),
    difficulty VARCHAR(20),
    language VARCHAR(20),
    duration INTEGER,
    status VARCHAR(20) DEFAULT 'waiting',
    problem_id INTEGER,
    winner VARCHAR(100),
    started_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE room_players (
    id SERIAL PRIMARY KEY,
    room_id INTEGER REFERENCES rooms(id) ON DELETE CASCADE,
    username VARCHAR(100),
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE battles (
    id SERIAL PRIMARY KEY,
    room_id INTEGER REFERENCES rooms(id) ON DELETE CASCADE,
    problem_id INTEGER,
    player1 VARCHAR(100),
    player2 VARCHAR(100),
    winner VARCHAR(100),
    duration INTEGER,
    player1_result JSONB,
    player2_result JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
