import { IsString, IsNotEmpty, Length } from 'class-validator';

export class ParseRequestDto {
    @IsString()
    @IsNotEmpty()
    @Length(3, 5000)
    text: string;
}
