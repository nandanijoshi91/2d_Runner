const pool = require('../config/db');

exports.createPlayer = async (req, res) => {
    const { username, email, device_id } = req.body;
    try {
        const [rows] = await pool.query(
            'INSERT INTO users (username, email, device_id) VALUES (?, ?, ?)',
            [username, email, device_id]
        );
        res.status(201).json({ id: rows.insertId, username, email });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            const [rows] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
            return res.json(rows[0]);
        }
        res.status(500).json({ error: err.message });
    }
};

exports.getPlayer = async (req, res) => {
    const { id } = req.params;
    try {
        const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
        if (rows.length === 0) return res.status(404).json({ error: 'Player not found' });
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
