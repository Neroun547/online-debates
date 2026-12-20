import { IsDateString } from "class-validator";

export class CreateSingleSlotDto {
    @IsDateString()
    startTime!: string;

    @IsDateString()
    endTime!: string;
}
