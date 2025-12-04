import { players } from '@/database/lib/schema';
import { relations } from 'drizzle-orm';
import { integer, varchar } from 'drizzle-orm/pg-core';
import { pgTable } from 'drizzle-orm/pg-core';

export const teams = pgTable('teams', {
  id: integer('id').generatedAlwaysAsIdentity({ startWith: 1 }).primaryKey(),
  name: varchar('name').notNull(),
  country: varchar('country').notNull(),
});

export const teamRelations = relations(teams, ({ many }) => ({
  players: many(players),
}));
