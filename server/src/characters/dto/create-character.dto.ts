import { IsBoolean, IsIn, IsNotEmpty, IsString } from "class-validator";
import { IsValidGameAsset } from "./is-valid-game-asset.decorator";

const allowedSexValues = ['male', 'female', 'other'];

export class CreateCharacterDto {
    @IsString()
    @IsNotEmpty({message: 'Character name missing.'})
    name!: string;
    
    @IsIn(allowedSexValues, { message: 'Invalid sex value.' })
    @IsNotEmpty()
    sex!: string;

    @IsValidGameAsset('race')
    @IsNotEmpty()
    race!: string;

    @IsValidGameAsset('class')
    @IsNotEmpty()
    class!: string;
    
    @IsBoolean()
    newcomer!: boolean;
}
