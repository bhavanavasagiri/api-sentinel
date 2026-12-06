
const path = require('path')
const dotenv = require('dotenv')
const { Pool } = require('pg')

// Load Neon environment variables from the project root.
dotenv.config({ path: path.resolve(__dirname, '../.env.local') })

// Keep support for the existing local development environment.
dotenv.config({ path: path.resolve(__dirname, '.env') })

const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: {
        rejectUnauthorized: false,
      },
    })
  : new Pool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      database: process.env.DB_NAME,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD || undefined,
    })

module.exports = pool
