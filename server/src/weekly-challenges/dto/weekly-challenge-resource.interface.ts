export interface WeeklyChallengeLink {
  href: string;
  method?: 'GET' | 'POST';
}

export interface WeeklyChallengeLinks {
  self: WeeklyChallengeLink;
  current?: WeeklyChallengeLink;
  create?: WeeklyChallengeLink;
  status?: WeeklyChallengeLink;
  finish?: WeeklyChallengeLink;
}

export class WeeklyChallengeResource {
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
  isCompleted!: boolean;
  status!: 'active' | 'finished';
  _links!: WeeklyChallengeLinks;
}
