import { IsBoolean,IsDateString , IsIn, IsNotEmpty, IsString, IsOptional,IsNumber,IsInt } from "class-validator";
//import { IsValidGameAsset } from "./is-valid-game-asset.decorator";



export class CreateChallengeDto {

  @IsString()
  description: string;

  @IsString()
  category: string;

  @IsNumber()
  @IsOptional()
  athlete_level?: number;

  @IsNumber()
  @IsOptional()
  multiplier?: number;

  @IsInt()
  @IsOptional()
  athlete_count?: number;

  @IsDateString()
  @IsOptional()
  start_date_local?: string;

  @IsNumber()
  @IsOptional()
  distance?: number;

  @IsNumber()
  @IsOptional()
  moving_time?: number;

  @IsNumber()
  @IsOptional()
  total_elevation_gain?: number;

  @IsNumber()
  @IsOptional()
  average_speed?: number;

  @IsNumber()
  @IsOptional()
  max_speed?: number;

  @IsNumber()
  @IsOptional()
  average_cadence?: number;

}
