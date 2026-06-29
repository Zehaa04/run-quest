import { IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateBattleDto {
  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  monster_id?: string;

  @IsOptional()
  @IsNumber()
  total_distance?: number;
}
