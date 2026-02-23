import knex from "knex"
import config from "./knexfile"
import { TariffsCollectorJob } from "./jobs/tariffs-collector.job"
import { GoogleSheetsUpdaterJob } from "./jobs/google_she"

const db = knex(config)

async function main() {
  console.log("Starting WB Tariffs Collector...")

  // Проверка подключения к БД
  try {
    await db.raw("SELECT 1")
    console.log("Database connected successfully")
  } catch (error) {
    console.error("Database connection failed:", error)
    process.exit(1)
  }

  // Запуск задач
  const collectorJob = new TariffsCollectorJob()
  const sheetsUpdaterJob = new GoogleSheetsUpdaterJob()

  collectorJob.start()
  sheetsUpdaterJob.start()

  console.log("All jobs started")
}

main().catch(console.error)
