import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Post } from "./post.entity";
import { PostsServiceDb } from "./post.service";

@Module({
    imports: [TypeOrmModule.forFeature([Post])],
    providers: [PostsServiceDb],
    exports: [PostsServiceDb],
})
export class PostsModuleDb {}
