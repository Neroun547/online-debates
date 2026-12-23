import { IsString } from "class-validator";

export class CreatePostCommentDto {
    @IsString()
    content: string;
}
