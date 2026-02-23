import path from "path"
import { Knex } from "knex"
import dotenv from "dotenv"

dotenv.config()

const config: Knex.Config = {
  client: "pg",
  connection: {
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT || "5432"),
    database: process.env.DB_NAME || "wb_tariffs",
    user: process.env.DB_USER || "postgres",
    password: process.env.DB_PASSWORD || "postgres",
  },
  migrations: {
    tableName: "knex_migrations",
    directory: path.join(__dirname, "db", "migrations"),
    extension: "ts",
  },
}

export default config
