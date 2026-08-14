import appConfig from '@config/index';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../../generated/prisma/client';

let instance: PrismaClient | null = null;

export function getPrismaClient(): PrismaClient {
  if (instance === null) {
    const adapter = new PrismaPg({ connectionString: appConfig.get('database.url') });
    instance = new PrismaClient({ adapter });
  }

  return instance;
}
