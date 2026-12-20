import {
    ArrayMaxSize,
    IsArray,
    IsInt,
    IsOptional,
    IsString,
    MaxLength,
    ValidateNested,
} from "class-validator";
import { Type } from "class-transformer";
import { SlotItemInTemplateDto } from "src/slots/dto/create-slots-template.dto";
import { CreateSingleSlotDto } from "./create-single-slot.dto";

export class CreatePostDto {
    // Weekly schedule: slots are generated from it for the next 3 months.
    @IsOptional()
    @IsArray()
    @ArrayMaxSize(50)
    @ValidateNested({ each: true })
    @Type(() => SlotItemInTemplateDto)
    slots?: SlotItemInTemplateDto[];

    // One-off slots, ISO date-time; without an offset it is the user's timezone.
    @IsOptional()
    @IsArray()
    @ArrayMaxSize(100)
    @ValidateNested({ each: true })
    @Type(() => CreateSingleSlotDto)
    singleSlots?: CreateSingleSlotDto[];

    @IsInt()
    subjectId!: number;

    @IsInt()
    categoryId!: number;

    // Same limit as POST_DESCRIPTION_MAX_LENGTH on the client.
    @IsString()
    @MaxLength(2000)
    description!: string;
}
