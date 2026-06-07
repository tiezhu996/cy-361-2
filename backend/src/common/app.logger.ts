import { Injectable, Logger } from "@nestjs/common";

@Injectable()
export class AppLogger {
  private readonly logger = new Logger("ldequipreserve");

  log(context: string, message: string) {
    this.logger.log(`[${context}] ${message}`);
  }

  info(message: string) {
    this.logger.log(message);
  }

  warn(context: string, message: string) {
    this.logger.warn(`[${context}] ${message}`);
  }

  error(context: string, message: string) {
    this.logger.error(`[${context}] ${message}`);
  }

  debug(context: string, message: string) {
    this.logger.debug(`[${context}] ${message}`);
  }
}
