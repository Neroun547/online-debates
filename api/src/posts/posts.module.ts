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

@Module({
    imports: [
        PostsModuleDb,
        CategoryModuleDb,
        SubjectModuleDb,
        UserModuleDb,
        SlotsModuleDb,
        SlotsTemplatesModuleDb,
    ],
    controllers: [UserPostsController, PostsController],
    providers: [PostsService],
})
export class PostsModule {}
