import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CreatePlayerDto } from './dto/create-player.dto';
import { UpdatePlayerDto } from './dto/update-player.dto';
import type { DrizzleDatabase } from '@/database/lib/definitions';
import { DATABASE_CONNECTION } from '@/database/lib/definitions';
import { and, eq } from 'drizzle-orm';
import { players } from '@/database/lib/schema';
import { PlayerInsert, PlayerUpdate } from './lib/definitions';

@Injectable()
export class PlayersService {
  constructor(
    @Inject(DATABASE_CONNECTION) private readonly db: DrizzleDatabase,
  ) {}

  async checkExistence(id: number) {
    const player = await this.db.query.players.findFirst({
      where: (t) => eq(t.id, id),
    });
    return !!player;
  }

  async findAll() {
    return await this.db.query.players.findMany();
  }

  async findOne(id: number) {
    return await this.db.query.players.findFirst({
      where: (t) => eq(t.id, id),
    });
  }

  async create(createPlayerDto: CreatePlayerDto) {
    const newPlayer: PlayerInsert = {
      name: createPlayerDto.name,
      goalCount: createPlayerDto.goalCount,
      birthDate: new Date(createPlayerDto.birthDate),
    };

    const [insertedPlayer] = await this.db
      .insert(players)
      .values(newPlayer)
      .returning();
    if (!insertedPlayer) {
      throw new Error('Failed to create new player');
    }

    return insertedPlayer;
  }

  async update(id: number, updatePlayerDto: UpdatePlayerDto) {
    const doesExist = await this.checkExistence(id);
    if (!doesExist) {
      throw new NotFoundException(`Player with id ${id} not found`);
    }

    const updatedValues: PlayerUpdate = {
      ...updatePlayerDto,
      birthDate: updatePlayerDto.birthDate
        ? new Date(updatePlayerDto.birthDate)
        : undefined,
    };

    const [updatedPlayer] = await this.db
      .update(players)
      .set(updatedValues)
      .where(eq(players.id, id))
      .returning();

    if (!updatedPlayer) {
      throw new Error(`Failed to update player with id ${id}`);
    }

    return updatedPlayer;
  }

  async remove(id: number) {
    const doesExist = await this.checkExistence(id);
    if (!doesExist) {
      throw new NotFoundException(`Player with id ${id} not found`);
    }
    const rows = await this.db
      .delete(players)
      .where(eq(players.id, id))
      .returning();

    if (rows.length === 0) {
      return {
        success: false,
        message: `Something went wrong deleting player with id ${id}`,
      };
    }

    return {
      success: true,
    };
  }

  async addToTeam(playerId: number, teamId: number) {
    const doesExist = await this.checkExistence(playerId);
    if (!doesExist) {
      throw new NotFoundException(`Player with id ${playerId} not found`);
    }

    const [updatedPlayer] = await this.db
      .update(players)
      .set({ teamId })
      .where(eq(players.id, playerId))
      .returning();

    if (!updatedPlayer) {
      throw new Error(`Failed to update player with id ${playerId}`);
    }

    return updatedPlayer;
  }

  async removeFromTeam(playerId: number, teamId: number) {
    const doesExist = await this.checkExistence(playerId);
    if (!doesExist) {
      throw new NotFoundException(`Player with id ${playerId} not found`);
    }

    const [updatedPlayer] = await this.db
      .update(players)
      .set({ teamId: null })
      .where(and(eq(players.id, playerId), eq(players.teamId, teamId)))
      .returning();

    if (!updatedPlayer) {
      throw new Error(`Failed to update player with id ${playerId}`);
    }

    return updatedPlayer;
  }
}
