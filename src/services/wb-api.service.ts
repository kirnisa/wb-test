import axios from "axios"
import { config } from "../config"
import { WbTariffResponse, WarehouseTariff } from "../types"

export class WbApiService {
  private readonly apiKey: string
  private readonly baseUrl: string

  constructor() {
    this.apiKey = config.wb.apiKey
    this.baseUrl = config.wb.apiUrl
  }

  async getTariffs(): Promise<WarehouseTariff[]> {
    try {
      const today = new Date().toISOString().split("T")[0]

      console.log(`Запрос тарифов за ${today}...`)

      const response = await axios.get<WbTariffResponse>(this.baseUrl, {
        headers: {
          Authorization: this.apiKey,
          "Content-Type": "application/json",
        },
        params: {
          date: today,
        },
      })

      console.log("Ответ от API получен")

      if (!response.data?.response?.data?.warehouseList) {
        console.error("Неверный формат ответа от API:", response.data)
        return []
      }

      console.log(`Получено ${response.data.response.data.warehouseList.length} записей`)

      const warehouseList = response.data.response.data.warehouseList.map(tariff => ({
        warehouseName: tariff.warehouseName || "",
        boxDeliveryAndStorageExpr: this.fixNumberFormat(tariff.boxDeliveryAndStorageExpr),
        boxDeliveryBase: this.fixNumberFormat(tariff.boxDeliveryBase),
        boxDeliveryLiter: this.fixNumberFormat(tariff.boxDeliveryLiter),
        boxStorageBase: this.fixNumberFormat(tariff.boxStorageBase),
        boxStorageLiter: this.fixNumberFormat(tariff.boxStorageLiter),
      }))

      return warehouseList
    } catch (error) {
      console.error("Error fetching WB tariffs:", error)
      throw error
    }
  }

  private fixNumberFormat(value: any): string {
    if (value === undefined || value === null) {
      return "0"
    }
    const stringValue = String(value)
    return stringValue.replace(",", ".").replace(/\s/g, "")
  }

  calculateCoefficient(tariff: WarehouseTariff): number {
    const baseValue = parseFloat(this.fixNumberFormat(tariff.boxDeliveryBase)) || 0
    const storageValue = parseFloat(this.fixNumberFormat(tariff.boxStorageBase)) || 0
    return baseValue + storageValue
  }
}
