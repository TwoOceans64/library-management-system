// Prisma connection service

import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

const MAX_ATTEMPTS = 5;
const RETRY_DELAY_MS = 3000;

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  private readonly logger = new Logger(PrismaService.name);

  // A free Neon database sleeps when idle, so the first connection can fail
  // while it wakes up. Retry a few times before giving up.
  async onModuleInit() {
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      try {
        await this.$connect();
        return;
      } catch (error) {
        if (attempt === MAX_ATTEMPTS) throw error;
        this.logger.warn(
          `Database connection failed (attempt ${attempt}/${MAX_ATTEMPTS}), retrying...`,
        );
        await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
      }
    }
  }
}