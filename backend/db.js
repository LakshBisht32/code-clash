import "dotenv/config";
import pg from "pg";

const { Pool } = pg;

// Managed Postgres providers (Render, Railway, Neon, etc.) hand you a
// single connection string instead of separate host/user/password vars,
// and require SSL for connections that leave their internal network.
const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_SSL === "false" ? false : { rejectUnauthorized: false },
    })
  : new Pool({
      user: process.env.DB_USER || "postgres",
      host: process.env.DB_HOST || "localhost",
      database: process.env.DB_NAME || "codeclash",
      password: process.env.DB_PASSWORD || "0511",
      port: process.env.DB_PORT || 5432,
    });

export default pool;
