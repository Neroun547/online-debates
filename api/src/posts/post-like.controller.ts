import { Controller, ParseIntPipe, Post, Param, UseGuards, Delete } from "@nestjs/common";
import { PostLikeService } from "./service/post-like.service";
import { User } from "src/user/auth/decorators/user.decorator";
import type { UserDomainInterface } from "src/db/user/interfaces/user.interfaces";
import { AuthGuard } from "src/user/auth/auth.guard";

@Controller("/post/:id/like")
export class PostLikes {
    constructor(private postLikeService: PostLikeService) {}

    @UseGuards(AuthGuard)
    @Post()
    async createLike(
        @Param("id", new ParseIntPipe()) postId: number,
        @User() user: UserDomainInterface,
    ) {
        await this.postLikeService.createLike(user.id, postId);

        return;
    }

    @UseGuards(AuthGuard)
    @Delete()
    async removeLike(
        @Param("id", new ParseIntPipe()) postId: number,
        @User() user: UserDomainInterface,
    ) {
        await this.postLikeService.removeLike(user.id, postId);

        return;
    }
}
