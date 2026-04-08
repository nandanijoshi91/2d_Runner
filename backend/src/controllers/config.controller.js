const pool = require('../config/db');

exports.getConfigs = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM configs WHERE is_active = TRUE');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getConfig = async (req, res) => {
    const { id } = req.params;
    try {
        const [rows] = await pool.query('SELECT * FROM configs WHERE id = ?', [id]);
        if (rows.length === 0) return res.status(404).json({ error: 'Config not found' });
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.updateConfig = async (req, res) => {
    const { id } = req.params;
    const { base_speed, max_speed, acceleration, spawn_frequency } = req.body;
    try {
        await pool.query(
            'UPDATE configs SET base_speed = ?, max_speed = ?, acceleration = ?, spawn_frequency = ? WHERE id = ?',
            [base_speed, max_speed, acceleration, spawn_frequency, id]
        );
        res.json({ status: 'Config updated' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
