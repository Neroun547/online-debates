import { Injectable, InternalServerErrorException } from "@nestjs/common";
import { PostLikeServiceDb } from "src/db/posts-likes/post-like.service";

@Injectable()
export class PostLikeService {
    constructor(private postLikeServiceDb: PostLikeServiceDb) {}

    async createLike(userId: number, postId: number) {
        try {
            await this.postLikeServiceDb.save({
                userId: userId,
                postId: postId,
            });
        } catch {
            throw new InternalServerErrorException();
        }
    }

    async removeLike(userId: number, postId: number) {
        try {
            await this.postLikeServiceDb.deleteByUserIdAndPostId(userId, postId);
        } catch {
            throw new InternalServerErrorException();
        }
    }
}
