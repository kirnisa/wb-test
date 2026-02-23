import { google } from "googleapis"
import { JWT } from "google-auth-library"
import { config } from "../config"
import { TariffRecord } from "../types"

export class GoogleSheetsService {
  private sheets: any
  private initialized = false

  constructor() {
    this.initialize()
  }

  private async initialize() {
    try {
      const auth = new JWT({
        email: config.google.serviceAccountEmail,
        key: config.google.privateKey,
        scopes: ["https://www.googleapis.com/auth/spreadsheets"],
      })

      this.sheets = google.sheets({ version: "v4", auth })
      this.initialized = true
      console.log("Google Sheets service initialized")
    } catch (error) {
      console.error("Failed to initialize Google Sheets:", error)
      throw error
    }
  }

  async updateTariffsSheet(spreadsheetId: string, tariffs: TariffRecord[]): Promise<void> {
    if (!this.initialized) {
      await this.initialize()
    }

    try {
      // Подготовка данных для записи
      const headers = [
        [
          "Дата",
          "Склад",
          "Коэффициент",
          "Доставка база",
          "Доставка литр",
          "Хранение база",
          "Хранение литр",
          "Доставка и хранение",
        ],
      ]

      const rows = tariffs.map(t => [
        t.date,
        t.warehouse_name,
        t.coefficient,
        t.box_delivery_base,
        t.box_delivery_liter,
        t.box_storage_base,
        t.box_storage_liter,
        t.box_delivery_and_storage_expr,
      ])

      const values = [...headers, ...rows]

      // Очищаем лист и записываем новые данные
      await this.sheets.spreadsheets.values.clear({
        spreadsheetId,
        range: "stocks_coefs!A:H",
      })

      await this.sheets.spreadsheets.values.update({
        spreadsheetId,
        range: "stocks_coefs!A1",
        valueInputOption: "RAW",
        requestBody: { values },
      })

      console.log(`Таблица ${spreadsheetId} успешно обновлена`)
    } catch (error) {
      console.error(`Ошибка при обновлении таблицы ${spreadsheetId}:`, error)
      throw error
    }
  }

  async updateAllSheets(tariffs: TariffRecord[]): Promise<void> {
    const sheetIds = config.google.sheetIds

    if (sheetIds.length === 0) {
      console.log("Нет ID таблиц для обновления")
      return
    }

    console.log(`Начинаем обновление ${sheetIds.length} таблиц...`)

    for (const sheetId of sheetIds) {
      try {
        await this.updateTariffsSheet(sheetId.trim(), tariffs)
        // Небольшая задержка между запросами
        await new Promise(resolve => setTimeout(resolve, 1000))
      } catch (error) {
        console.error(`Ошибка при обновлении таблицы ${sheetId}:`, error)
      }
    }
  }
}
