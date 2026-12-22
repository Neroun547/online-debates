import { Controller, Get, Query, UseGuards } from "@nestjs/common";
import { GetPostsDto } from "./dto/get-posts.dto";
import { PostsService } from "./service/posts.service";
import { AuthOptionalGuard } from "src/user/auth/auth-optional.guard";
import { User } from "src/user/auth/decorators/user.decorator";
import type { UserDomainInterface } from "src/db/user/interfaces/user.interfaces";

@Controller("posts")
export class PostsController {
    constructor(private postService: PostsService) {}

    @UseGuards(AuthOptionalGuard)
    @Get()
    async getPosts(@Query() query: GetPostsDto, @User() user: UserDomainInterface | null) {
        return await this.postService.getPosts(
            {
                page: query.page,
                take: query.take,
            },
            user ? user.id : undefined,
        );
    }
}
