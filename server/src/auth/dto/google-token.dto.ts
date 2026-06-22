import {IsString, IsNotEmpty, IsIn} from 'class-validator';

export class GoogleTokenDto {
    @IsString()
    @IsIn(['google'])
    provider: string;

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
