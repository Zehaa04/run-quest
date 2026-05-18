import { IsBoolean, IsNotEmpty, IsString } from "class-validator";

export class CreateCharacterDto {
    @IsString()
    @IsNotEmpty({message: 'Character name missing.'})
    name!: string;

    @IsString()
    @IsNotEmpty()
    race!: string;

    @IsString()
    @IsNotEmpty()
    class!: string;
    
    @IsBoolean()
    @IsNotEmpty()
    newcomer!: boolean;
}
