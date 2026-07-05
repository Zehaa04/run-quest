import { Controller, Get, Param, UseGuards, Req, Header } from '@nestjs/common';
import { RoadmapsService } from './roadmaps.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth-guard';
import { toResource } from 'src/common/hypermedia';

@Controller('roadmaps')
export class RoadmapsController {
  constructor(private readonly roadmapService: RoadmapsService) {}

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @Header('Cache-Control', 'no-store')
  async findOne(@Param('id') id: string, @Req() req) {
    const userId = req.user.id;
    const roadmap = await this.roadmapService.findOne(userId, +id);

    return toResource(
        {
          ...roadmap,
          current_battle: roadmap.current_battle ? this.toBattleResource(roadmap.current_battle) : null,
          battles: (roadmap.battles || []).map((battle: any) => this.toBattleResource(battle)),
        },
        {
          self: `/v1/roadmaps/${roadmap.id}`,
          character: roadmap.character?.id ? `/v1/characters/${roadmap.character.id}` : undefined,
          currentBattle: roadmap.current_battle?.id ? `/v1/battles/${roadmap.current_battle.id}` : undefined,
        },
    );
  }

  private toBattleResource(battle: any) {
    const finishedChallenges = (battle.challenges || []).filter((challenge: any) => challenge.finished).length;
    const canFinish = !battle.finished
        && finishedChallenges >= 2
        && (battle.progression ?? 0) >= (battle.total_distance ?? 0);

    return toResource(
        {
          ...battle,
          challenges: (battle.challenges || []).map((challenge: any) => this.toChallengeResource(challenge)),
        },
        {
          self: `/v1/battles/${battle.id}`,
          challenges: `/v1/battles/${battle.id}/challenges`,
          finish: canFinish ? { href: '/v1/battles/' + battle.id + '/finish', method: 'POST' } : undefined,
          monster: battle.monster_id ? `/v1/monsters/${battle.monster_id}` : undefined,
        },
    );
  }

  private toChallengeResource(challenge: any) {
    return toResource(challenge, {
      self: `/v1/challenges/${challenge.id}`,
      status: `/v1/challenges/${challenge.id}/status`,
      finish: !challenge.finished ? { href: '/v1/challenges/' + challenge.id + '/finish', method: 'POST' } : undefined,
    });
  }
}