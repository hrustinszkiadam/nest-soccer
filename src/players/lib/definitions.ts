import { players } from './schema';

export type Player = typeof players.$inferSelect;
export type PlayerInsert = typeof players.$inferInsert;
export type PlayerUpdate = Partial<PlayerInsert>;
