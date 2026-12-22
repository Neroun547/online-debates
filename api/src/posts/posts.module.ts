import { Module } from "@nestjs/common";
import { UserPostsController } from "./user-posts.controller";
import { PostsService } from "./service/posts.service";
import { PostsModuleDb } from "src/db/posts/post.module";
import { CategoryModuleDb } from "src/db/category/category.module";
import { SubjectModuleDb } from "src/db/subjects/subject.module";
import { UserModuleDb } from "src/db/user/user.module";
import { SlotsModuleDb } from "src/db/slots/slots.module";
import { SlotsTemplatesModuleDb } from "src/db/slots-templates/slots-templates.module";
import { PostsController } from "./posts.controller";
import { PostLikeModuleDb } from "src/db/posts-likes/post-like.module";
import { PostLikes } from "./post-like.controller";
import { PostLikeService } from "./service/post-like.service";

@Module({
    imports: [
        PostsModuleDb,
        CategoryModuleDb,
        SubjectModuleDb,
        UserModuleDb,
        SlotsModuleDb,
        SlotsTemplatesModuleDb,
        PostLikeModuleDb,
    ],
    controllers: [UserPostsController, PostsController, PostLikes],
    providers: [PostsService, PostLikeService],
})
export class PostsModule {}
