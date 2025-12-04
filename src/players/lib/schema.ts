import { teams } from '@/teams/lib/schema';
import { integer } from 'drizzle-orm/pg-core';
import { smallint, timestamp, varchar } from 'drizzle-orm/pg-core';
import { pgTable } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm/relations';

export const players = pgTable('players', {
  id: integer('id').generatedAlwaysAsIdentity({ startWith: 1 }).primaryKey(),
  name: varchar('name').notNull(),
  goalCount: smallint('goal_count').notNull().default(0),
  birthDate: timestamp('birth_date').notNull(),
  teamId: integer('team_id').references(() => teams.id, {
    onDelete: 'set null',
  }),
});

export const playerRelations = relations(players, ({ one }) => ({
  team: one(teams, {
    fields: [players.teamId],
    references: [teams.id],
  }),
}));
