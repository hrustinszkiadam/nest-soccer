import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from './schema';
import { reset } from 'drizzle-seed';
import {
  generatePlaceholderPlayerData,
  generatePlaceholderTeamData,
} from './placeholder-data';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  throw new Error('DATABASE_URL is not defined in environment variables');
}

const db = drizzle(DATABASE_URL, {
  schema,
  casing: 'snake_case',
});

const recordCount =
  process.argv.length > 2 ? parseInt(process.argv[2], 10) : undefined;

async function main() {
  await reset(db, schema);
  const teams = await db
    .insert(schema.teams)
    .values(
      Array.from({ length: recordCount ?? 15 }, () =>
        generatePlaceholderTeamData(),
      ),
    )
    .returning();
  const teamIds = teams.map((team) => team.id);

  await db
    .insert(schema.players)
    .values(
      Array.from({ length: recordCount ? recordCount * 2 : 30 }, () =>
        generatePlaceholderPlayerData(teamIds),
      ),
    );
}

main()
  .then(() => {
    console.log('Seeding completed successfully.');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Error during seeding:', error);
    process.exit(1);
  });
