import knex from "knex"
import config from "../knexfile"
import { TariffRecord, WarehouseTariff } from "../types"
import { WbApiService } from "./wb-api.service"

const db = knex(config)

export class TariffsService {
  private wbApi: WbApiService

  constructor() {
    this.wbApi = new WbApiService()
  }

  async collectAndSaveTodayTariffs(): Promise<void> {
    try {
      const today = new Date().toISOString().split("T")[0]
      const tariffs = await this.wbApi.getTariffs()

      console.log(`Получено ${tariffs.length} тарифов за ${today}`)

      for (const tariff of tariffs) {
        await this.saveOrUpdateTariff(today, tariff)
      }

      console.log(`Данные за ${today} успешно сохранены`)
    } catch (error) {
      console.error("Ошибка при сборе тарифов:", error)
      throw error
    }
  }

  private async saveOrUpdateTariff(date: string, tariff: WarehouseTariff): Promise<void> {
    const coefficient = this.wbApi.calculateCoefficient(tariff)

    const parseNumber = (value: any): number => {
      if (value === undefined || value === null) return 0
      if (typeof value === "number") return value
      const stringValue = String(value)
      const normalized = stringValue.replace(",", ".").replace(/\s/g, "")
      const parsed = parseFloat(normalized)

      return isNaN(parsed) ? 0 : parsed
    }

    const record: Partial<TariffRecord> = {
      date,
      warehouse_name: tariff.warehouseName,
      box_delivery_and_storage_expr: parseNumber(tariff.boxDeliveryAndStorageExpr),
      box_delivery_base: parseNumber(tariff.boxDeliveryBase),
      box_delivery_liter: parseNumber(tariff.boxDeliveryLiter),
      box_storage_base: parseNumber(tariff.boxStorageBase),
      box_storage_liter: parseNumber(tariff.boxStorageLiter),
      coefficient,
      updated_at: new Date(),
    }

    await db("tariffs").insert(record).onConflict(["date", "warehouse_name"]).merge()
  }

  async getTariffsForDate(date: string): Promise<TariffRecord[]> {
    return db("tariffs").where({ date }).orderBy("coefficient", "asc")
  }

  async getLatestTariffs(): Promise<TariffRecord[]> {
    const latestDate = await db("tariffs").max("date as maxDate").first()

    if (!latestDate?.maxDate) {
      return []
    }

    return this.getTariffsForDate(latestDate.maxDate as string)
  }
}
