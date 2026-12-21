import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseIntPipe,
    Post,
    Put,
    Query,
    UseGuards,
} from "@nestjs/common";
import { CreatePostDto } from "./dto/create-post.dto";
import { PostsService } from "./service/posts.service";
import { AuthGuard } from "src/user/auth/auth.guard";
import { User } from "src/user/auth/decorators/user.decorator";
import type { UserDomainInterface } from "src/db/user/interfaces/user.interfaces";
import { GetUserPostsDto } from "./dto/get-user-posts.dto";
import { UpdatePostDto } from "./dto/update-post.dto";

@Controller("user/posts")
export class UserPostsController {
    constructor(private postService: PostsService) {}

    @UseGuards(AuthGuard)
    @Post()
    async createPost(@Body() body: CreatePostDto, @User() user: UserDomainInterface) {
        await this.postService.savePost(body, user.id);

        return;
    }

    @UseGuards(AuthGuard)
    @Get()
    async getPosts(@Query() query: GetUserPostsDto, @User() user: UserDomainInterface) {
        return await this.postService.getUserPosts({
            take: query.take,
            page: query.page,
            userId: user.id,
        });
    }

    @UseGuards(AuthGuard)
    @Delete(":id")
    async deletePostById(
        @Param("id", new ParseIntPipe()) id: number,
        @User() user: UserDomainInterface,
    ) {
        await this.postService.deletePost(id, user.id);

        return;
    }

    @UseGuards(AuthGuard)
    @Get(":id")
    async getPost(@Param("id", new ParseIntPipe()) id: number, @User() user: UserDomainInterface) {
        return await this.postService.getPostForEdit(id, user.id);
    }

    @UseGuards(AuthGuard)
    @Put(":id")
    async updatePost(
        @Body() body: UpdatePostDto,
        @User() user: UserDomainInterface,
        @Param("id", new ParseIntPipe()) id: number,
    ) {
        await this.postService.updatePost(id, user.id, body);

        return;
    }
}
