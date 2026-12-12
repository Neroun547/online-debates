import { IsNotEmpty, IsOptional, IsString, MaxLength } from "class-validator";

export class SaveNoteDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(300)
    title!: string;

    @IsOptional()
    @IsString()
    @MaxLength(5000)
    text?: string;
}
