import { Player } from '@/players/lib/definitions';
import { teams } from './schema';

export type Team = typeof teams.$inferSelect;
export type TeamInsert = typeof teams.$inferInsert;
export type TeamUpdate = Partial<typeof teams.$inferSelect>;

export type TeamWithPlayers = Team & { players: Player[] };
