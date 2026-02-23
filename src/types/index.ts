export interface WbTariffResponse {
  response: {
    data: {
      dtNextBox: string | null
      dtTillMax: string | null
      warehouseList: WarehouseTariff[]
    }
  }
}

export interface WarehouseTariff {
  warehouseName: string
  boxDeliveryAndStorageExpr: string
  boxDeliveryBase: string
  boxDeliveryLiter: string
  boxStorageBase: string
  boxStorageLiter: string
}

export interface TariffRecord {
  id?: number
  date: string
  warehouse_name: string
  box_delivery_and_storage_expr: number
  box_delivery_base: number
  box_delivery_liter: number
  box_storage_base: number
  box_storage_liter: number
  coefficient: number
  created_at: Date
  updated_at: Date
}

export interface GoogleSheetConfig {
  spreadsheetId: string
  range: string
}
