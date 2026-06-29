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
  used_activity_id!: string | null;
  used_activity_name!: string | null;
  used_activity_date!: Date | null;
  used_activity_value!: number | null;
  athlete_count!: number | null;
  start_date_local!: string | null;
  distance!: number | null;
  moving_time!: number | null;
  total_elevation_gain!: number | null;
  average_speed!: number | null;
  max_speed!: number | null;
  average_cadence!: number | null;
  average_heartrate!: number | null;
  max_heartrate!: number | null;
  created_at!: Date;
  updated_at!: Date;
  _links!: WeeklyChallengeLinks;
}
