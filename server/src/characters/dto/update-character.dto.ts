import {IsBoolean, IsIn, IsNotEmpty, IsOptional, IsString} from "class-validator";
import { IsValidGameAsset } from "./is-valid-game-asset.decorator";

const allowedSexValues = ['male', 'female'];

export class UpdateCharacterDto {
    @IsOptional()
    @IsString()
    @IsNotEmpty()
    name?: string;

    @IsOptional()
    @IsIn(allowedSexValues, { message: 'Invalid sex value.' })
    sex?: string;

    @IsOptional()
    @IsValidGameAsset('race')
    race?: string;

    @IsOptional()
    @IsValidGameAsset('class')
    class?: string;

    @IsOptional()
    @IsBoolean()
    active?: boolean;
}