import cron from 'node-cron';
import { TariffsService } from '../services/tariffs.service';

export class TariffsCollectorJob {
  private tariffsService: TariffsService;
  private isRunning = false;

  constructor() {
    this.tariffsService = new TariffsService();
  }

  start() {
    // Запускаем сразу при старте
    this.execute();

    // Затем каждый час
    cron.schedule('0 * * * *', () => {
      this.execute();
    });

    console.log('Tariffs collector job started');
  }

  private async execute() {
    if (this.isRunning) {
      console.log('Предыдущий запуск еще выполняется, пропускаем...');
      return;
    }

    this.isRunning = true;
    try {
      await this.tariffsService.collectAndSaveTodayTariffs();
    } catch (error) {
      console.error('Ошибка в tariffs collector job:', error);
    } finally {
      this.isRunning = false;
    }
  }
}