const pool = require('../config/db');

exports.getTopScores = async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT s.score, s.achieved_at, u.username 
             FROM scores s 
             JOIN users u ON s.user_id = u.id 
             ORDER BY s.score DESC 
             LIMIT 10`
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getRecentScores = async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT s.score, s.achieved_at, u.username 
             FROM scores s 
             JOIN users u ON s.user_id = u.id 
             ORDER BY s.achieved_at DESC 
             LIMIT 10`
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
