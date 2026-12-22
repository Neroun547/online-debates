import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { PostLike } from "./post-like.entity";
import { PostLikeServiceDb } from "./post-like.service";

@Module({
    imports: [TypeOrmModule.forFeature([PostLike])],
    providers: [PostLikeServiceDb],
    exports: [PostLikeServiceDb],
})
export class PostLikeModuleDb {}
