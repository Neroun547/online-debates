import { Type } from "class-transformer";
import { IsInt, Max, Min } from "class-validator";

export class GetPostsDto {
    @Type(() => Number)
    @Min(1)
    @IsInt()
    page: number;

    @Type(() => Number)
    @Max(20)
    @Min(1)
    @IsInt()
    take: number;
}
