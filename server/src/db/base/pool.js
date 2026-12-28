require('dotenv').config({ path: require('path').resolve(__dirname, '../../../../.env') })
const { Pool } = require('pg')

const pool = new Pool({
    database: process.env.DB_NAME || 'booking_system',
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 5432,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD,
})

module.exports = pool
