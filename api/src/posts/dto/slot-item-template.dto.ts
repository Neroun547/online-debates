import { IsInt, Min, Max, IsMilitaryTime } from "class-validator";

export class SlotItemInTemplateDto {
    @IsInt()
    @Min(1)
    @Max(7)
    weekday!: number;

    @IsMilitaryTime({
        message: "startTime must have HH:mm format",
    })
    startTime!: string;

    @IsMilitaryTime({
        message: "endTime must have HH:mm format",
    })
    endTime!: string;
}
