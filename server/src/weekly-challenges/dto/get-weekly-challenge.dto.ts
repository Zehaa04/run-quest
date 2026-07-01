export interface WeeklyChallengeLink {
  href: string;
  method?: 'GET' | 'POST';
}

export interface WeeklyChallengeLinks {
  self: WeeklyChallengeLink;
  current?: WeeklyChallengeLink;
  status?: WeeklyChallengeLink;
  finish?: WeeklyChallengeLink;
}

export class GetWeeklyChallengeDto {
  id!: number;
  week_start!: string;
  week_end!: string;
  description!: string;
  category!: string;
  progression!: number;
  target_battles!: number;
  completed_battles!: number;
  finished!: boolean;
  finished_at!: Date | null;
  created_at!: Date;
  updated_at!: Date;
  _links!: WeeklyChallengeLinks;
}
