import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseIntPipe,
    Post,
    Query,
    UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "src/user/auth/auth.guard";
import { CreatePostCommentDto } from "./dto/create-post-comment.dto";
import { PostCommentService } from "./service/post-comment.service";
import { User } from "src/user/auth/decorators/user.decorator";
import type { UserDomainInterface } from "src/db/user/interfaces/user.interfaces";

@Controller("/post/:postId/comments")
export class PostComments {
    constructor(private postCommentService: PostCommentService) {}

    @UseGuards(AuthGuard)
    @Post()
    async createComment(
        @Body() body: CreatePostCommentDto,
        @User() user: UserDomainInterface,
        @Param("postId", new ParseIntPipe()) postId: number,
    ) {
        await this.postCommentService.saveComment({
            userId: user.id,
            postId: postId,
            content: body.content,
        });

        return;
    }

    @UseGuards(AuthGuard)
    @Delete(":commentId")
    async deleteComment(
        @Param("commentId", new ParseIntPipe()) commentId: number,
        @Param("postId", new ParseIntPipe()) postId: number,
        @User() user: UserDomainInterface,
    ) {
        await this.postCommentService.deleteCommentById({
            userId: user.id,
            postId: postId,
            commentId: commentId,
        });

        return;
    }

    @Get()
    async getComments(
        @Param("postId", new ParseIntPipe()) postId: number,
        @Query("page", new ParseIntPipe()) page: number,
        @Query("take", new ParseIntPipe()) take: number,
    ) {
        return await this.postCommentService.getCommentsByPost({
            take: take,
            postId: postId,
            page: page,
        });
    }
}
