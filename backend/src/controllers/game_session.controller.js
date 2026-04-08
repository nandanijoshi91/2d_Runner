const pool = require('../config/db');
const { v4: uuidv4 } = require('uuid');

exports.startSession = async (req, res) => {
    const { user_id, config_id } = req.body;
    const session_id = uuidv4();
    try {
        await pool.query(
            'INSERT INTO game_sessions (id, user_id, config_id) VALUES (?, ?, ?)',
            [session_id, user_id, config_id || 1]
        );
        res.status(201).json({ id: session_id, user_id, start_time: new Date() });
    } catch (err) {
        console.error('Error starting session:', err);
        res.status(500).json({ error: err.message });
    }
};

exports.saveScore = async (req, res) => {
    const { session_id, score, duration, difficulty_reached } = req.body;
    try {
        const [session] = await pool.query('SELECT user_id FROM game_sessions WHERE id = ?', [session_id]);
        if (session.length === 0) return res.status(404).json({ error: 'Session not found' });
        
        await pool.query(
            'UPDATE game_sessions SET last_score = ? WHERE id = ?',
            [score, session_id]
        );
        
        await pool.query(
            'INSERT INTO scores (user_id, session_id, score, duration, difficulty_reached) VALUES (?, ?, ?, ?, ?)',
            [session[0].user_id, session_id, score, duration, difficulty_reached]
        );
        
        res.json({ status: 'Score updated' });
    } catch (err) {
        console.error('Error saving score:', err);
        res.status(500).json({ error: err.message });
    }
};

exports.endSession = async (req, res) => {
    const { session_id } = req.params;
    try {
        await pool.query(
            'UPDATE game_sessions SET end_time = CURRENT_TIMESTAMP, is_active = FALSE WHERE id = ?',
            [session_id]
        );
        res.json({ status: 'Session ended' });
    } catch (err) {
        console.error('Error ending session:', err);
        res.status(500).json({ error: err.message });
    }
};
