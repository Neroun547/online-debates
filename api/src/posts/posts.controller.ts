import { Controller, Get, Query } from "@nestjs/common";
import { GetPostsDto } from "./dto/get-posts.dto";
import { PostsService } from "./service/posts.service";

@Controller("posts")
export class PostsController {
    constructor(private postService: PostsService) {}

    @Get()
    async getPosts(@Query() query: GetPostsDto) {
        return await this.postService.getPosts({
            page: query.page,
            take: query.take,
        });
    }
}
