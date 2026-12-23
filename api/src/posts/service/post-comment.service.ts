import { Injectable } from "@nestjs/common";
import { PostCommentServiceDb } from "src/db/posts/comment/post-comment.service";

@Injectable()
export class PostCommentService {
    constructor(private postCommentServiceDb: PostCommentServiceDb) {}

    async saveComment(params: { userId: number; postId: number; content: string }) {
        await this.postCommentServiceDb.save({
            userId: params.userId,
            postId: params.postId,
            content: params.content,
        });
    }

    async deleteCommentById(params: { commentId: number; postId: number; userId: number }) {
        await this.postCommentServiceDb.delete({
            userId: params.userId,
            postId: params.postId,
            id: params.commentId,
        });
    }

    async getCommentsByPost(params: { postId: number; take: number; page: number }) {
        return await this.postCommentServiceDb.findWithPagination({
            postId: params.postId,
            take: params.take,
            page: params.page,
        });
    }
}
