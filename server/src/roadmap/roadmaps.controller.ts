import { Controller, Get, Param, UseGuards, Req, Header } from '@nestjs/common'; // 👈 Header importiert
import { RoadmapsService } from './roadmaps.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth-guard';
import { toResource } from 'src/common/hypermedia';

@Controller('roadmaps')
export class RoadmapsController {
  constructor(private readonly roadmapService: RoadmapsService) {}

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @Header('Cache-Control', 'no-cache')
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
          self: `/roadmaps/${roadmap.id}`,
          character: roadmap.character?.id ? `/characters/${roadmap.character.id}` : undefined,
          currentBattle: roadmap.current_battle?.id ? `/battles/${roadmap.current_battle.id}` : undefined,
        },
    );
  }

  private toBattleResource(battle: any) {
    const completedChallenges = (battle.challenges || []).filter((challenge: any) => challenge.finished).length;
    const canFinish = !battle.finished
        && completedChallenges >= 2
        && (battle.progression ?? 0) >= (battle.total_distance ?? 0);

    return toResource(
        {
          ...battle,
          challenges: (battle.challenges || []).map((challenge: any) => this.toChallengeResource(challenge)),
        },
        {
          self: `/battles/${battle.id}`,
          challenges: `/battles/${battle.id}/challenges`,
          finish: canFinish ? { href: '/battles/' + battle.id + '/finish', method: 'POST' } : undefined,
          monster: battle.monster_id ? `/monsters/${battle.monster_id}` : undefined,
        },
    );
  }

  private toChallengeResource(challenge: any) {
    return toResource(challenge, {
      self: `/challenges/${challenge.id}`,
      status: `/challenges/${challenge.id}/status`,
      complete: !challenge.finished ? { href: '/challenges/' + challenge.id + '/complete', method: 'POST' } : undefined,
    });
  }
}