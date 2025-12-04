import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CreateTeamDto } from './dto/create-team.dto';
import { UpdateTeamDto } from './dto/update-team.dto';
import {
  DATABASE_CONNECTION,
  type DrizzleDatabase,
} from '@/database/lib/definitions';
import { eq } from 'drizzle-orm';
import { TeamInsert } from './lib/definitions';
import { teams } from '@/database/lib/schema';
import { PlayersService } from '@/players/players.service';

@Injectable()
export class TeamsService {
  constructor(
    @Inject(DATABASE_CONNECTION) private readonly db: DrizzleDatabase,
    private readonly playersService: PlayersService,
  ) {}

  async checkExistence(id: number) {
    const team = await this.db.query.teams.findFirst({
      where: (t) => eq(t.id, id),
    });
    return !!team;
  }

  async findAll() {
    return await this.db.query.teams.findMany();
  }

  async findOne(id: number) {
    return await this.db.query.teams.findFirst({
      where: (teams) => eq(teams.id, id),
    });
  }

  async create(createTeamDto: CreateTeamDto) {
    const newTeam: TeamInsert = {
      ...createTeamDto,
    };
    const [insertedTeam] = await this.db
      .insert(teams)
      .values(newTeam)
      .returning();

    if (!insertedTeam) {
      throw new Error('Failed to create team');
    }

    return insertedTeam;
  }

  async update(id: number, updateTeamDto: UpdateTeamDto) {
    const doesExist = await this.checkExistence(id);
    if (!doesExist) {
      throw new NotFoundException(`Team with id ${id} not found`);
    }

    const [updatedTeam] = await this.db
      .update(teams)
      .set(updateTeamDto)
      .where(eq(teams.id, id))
      .returning();

    if (!updatedTeam) {
      throw new Error(`Failed to update team with id ${id}`);
    }

    return updatedTeam;
  }

  async remove(id: number) {
    const doesExist = await this.checkExistence(id);
    if (!doesExist) {
      throw new NotFoundException(`Team with id ${id} not found`);
    }

    const rows = await this.db
      .delete(teams)
      .where(eq(teams.id, id))
      .returning();

    if (rows.length === 0) {
      return {
        success: false,
        message: `Something went wrong deleting team with id ${id}`,
      };
    }

    return {
      success: true,
    };
  }

  async findAllWithPlayers() {
    return await this.db.query.teams.findMany({
      with: { players: true },
    });
  }

  async findOneWithPlayers(id: number) {
    return await this.db.query.teams.findFirst({
      where: (teams) => eq(teams.id, id),
      with: { players: true },
    });
  }

  async addPlayerToTeam(teamId: number, playerId: number) {
    const doesExist = await this.checkExistence(teamId);
    if (!doesExist) {
      throw new NotFoundException(`Team with id ${teamId} not found`);
    }

    const result = await this.playersService.addToTeam(playerId, teamId);
    return result;
  }

  async removePlayerFromTeam(teamId: number, playerId: number) {
    const doesExist = await this.checkExistence(teamId);
    if (!doesExist) {
      throw new NotFoundException(`Team with id ${teamId} not found`);
    }

    const result = await this.playersService.removeFromTeam(playerId, teamId);
    return result;
  }
}
