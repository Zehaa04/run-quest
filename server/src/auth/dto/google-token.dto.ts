import { IsString, IsNotEmpty } from 'class-validator';

export class GoogleTokenDto {
    @IsString()
    @IsNotEmpty()
    code!: string;

    @IsString()
    @IsNotEmpty()
    code_verifier!: string;

    @IsString()
    @IsNotEmpty()
    redirect_uri!: string;
}
