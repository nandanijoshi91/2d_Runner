const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

async function init() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        multipleStatements: true
    });

    console.log('Connected to MySQL.');

    const schema = fs.readFileSync(path.join(__dirname, 'src', 'config', 'schema.sql'), 'utf8');
    
    try {
        await connection.query(schema);
        console.log('Database and tables initialized successfully.');
    } catch (err) {
        console.error('Error initializing database:', err.message);
    } finally {
        await connection.end();
    }
}

init();
