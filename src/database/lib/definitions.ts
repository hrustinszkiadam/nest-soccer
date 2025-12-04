import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schema from './schema';

export const DATABASE_CONNECTION = 'DATABASE_CONNECTION' as const;

export type DrizzleDatabase = NodePgDatabase<typeof schema>;
