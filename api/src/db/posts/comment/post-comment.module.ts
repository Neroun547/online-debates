import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { PostComment } from "./post-comment.entity";
import { PostCommentServiceDb } from "./post-comment.service";

@Module({
    imports: [TypeOrmModule.forFeature([PostComment])],
    providers: [PostCommentServiceDb],
    exports: [PostCommentServiceDb],
})
export class PostCommentModuleDb {}
