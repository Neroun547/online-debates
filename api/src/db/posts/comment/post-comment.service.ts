import { Injectable, NotFoundException } from "@nestjs/common";
import { Repository } from "typeorm";
import { PostComment } from "./post-comment.entity";
import {
    CreatePostCommentInterface,
    PostCommentDomainInterface,
} from "./interfaces/post-comment.interfaces";
import { PostCommentMapper } from "./post-comment.mapper";
import { EntityManager } from "typeorm/browser/index.js";

@Injectable()
export class PostCommentServiceDb {
    constructor(
        private repository: Repository<PostComment>,
        private em: EntityManager,
    ) {}

    async save(data: CreatePostCommentInterface) {
        const model = PostCommentMapper.toSave(data);

        await this.repository.insert(model);
    }

    delete(params: { userId: number; postId: number; id: number }) {
        return this.em.transaction("READ COMMITTED", async (tx) => {
            const commentInDb = await tx
                .createQueryBuilder(PostComment, "comment")
                .setLock("pessimistic_read")
                .where("comment.userId = :userId AND comment.postId = :postId AND comment.id = :id")
                .getOne();

            if (!commentInDb) {
                throw new NotFoundException({ message: "Comment not found" });
            }
            await tx.delete(PostComment, { where: { id: commentInDb.id } });
        });
    }

    async findWithPagination(params: {
        page: number;
        take: number;
        postId: number;
    }): Promise<PostCommentDomainInterface[]> {
        const data = await this.repository.find({
            where: { postId: params.postId },
            take: params.take,
            skip: (params.page - 1) * params.take,
        });

        return data.map((item) => PostCommentMapper.toDomain(item));
    }
}
