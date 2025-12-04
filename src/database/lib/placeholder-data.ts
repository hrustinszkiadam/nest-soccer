import { PlayerInsert } from '@/players/lib/definitions';
import { Team, TeamInsert } from '@/teams/lib/definitions';
import { faker } from '@faker-js/faker';

export function generatePlaceholderTeamData(): TeamInsert {
  return {
    name: faker.company.name(),
    country: faker.location.country(),
  };
}

export function generatePlaceholderPlayerData(
  teamIds: Team['id'][],
): PlayerInsert {
  return {
    name: faker.person.fullName(),
    goalCount: faker.number.int({ min: 0, max: 100 }),
    birthDate: faker.date.past({ years: 40 }),
    teamId: faker.helpers.arrayElement(teamIds),
  };
}
