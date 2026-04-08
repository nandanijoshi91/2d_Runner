const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const pool = require('./config/db');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Routes
const playerRoutes = require('./routes/player.routes');
const gameSessionRoutes = require('./routes/game_session.routes');
const leaderboardRoutes = require('./routes/leaderboard.routes');
const configRoutes = require('./routes/config.routes');

app.use('/api/players', playerRoutes);
app.use('/api/sessions', gameSessionRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/config', configRoutes);

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date() });
});

// Database check
app.get('/db-check', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT 1 + 1 AS solution');
        res.json({ status: 'Database connected', result: rows[0].solution });
    } catch (err) {
        res.status(500).json({ status: 'Database error', error: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`Backend Server running on port ${PORT}`);
});
