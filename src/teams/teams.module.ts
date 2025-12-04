import { Module } from '@nestjs/common';
import { TeamsService } from './teams.service';
import { TeamsController } from './teams.controller';
import { DatabaseModule } from '@/database/database.module';
import { PlayersModule } from '@/players/players.module';

@Module({
  imports: [DatabaseModule, PlayersModule],
  controllers: [TeamsController],
  providers: [TeamsService],
})
export class TeamsModule {}
