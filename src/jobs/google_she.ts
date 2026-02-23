import cron from 'node-cron';
import { TariffsService } from '../services/tariffs.service';
import { GoogleSheetsService } from '../services/google-sheets.service';

export class GoogleSheetsUpdaterJob {
  private tariffsService: TariffsService;
  private googleSheetsService: GoogleSheetsService;
  private isRunning = false;

  constructor() {
    this.tariffsService = new TariffsService();
    this.googleSheetsService = new GoogleSheetsService();
  }

  start() {
    // Запускаем сразу при старте
    this.execute();

    // Затем каждый час, но с задержкой в 5 минут после сбора тарифов
    cron.schedule('5 * * * *', () => {
      this.execute();
    });

    console.log('Google Sheets updater job started');
  }

  private async execute() {
    if (this.isRunning) {
      console.log('Предыдущий запуск еще выполняется, пропускаем...');
      return;
    }

    this.isRunning = true;
    try {
      const tariffs = await this.tariffsService.getLatestTariffs();
      
      if (tariffs.length === 0) {
        console.log('Нет данных для обновления');
        return;
      }

      await this.googleSheetsService.updateAllSheets(tariffs);
    } catch (error) {
      console.error('Ошибка в google sheets updater job:', error);
    } finally {
      this.isRunning = false;
    }
  }
}