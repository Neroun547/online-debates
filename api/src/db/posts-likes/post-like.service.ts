import { ConflictException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { PostLike } from "./post-like.entity";
import { Repository, EntityManager } from "typeorm";
import { CreatePostLikeInterface } from "./interfaces/post-like.interface";
import { PostLikeMapper } from "./post-like.mapper";

@Injectable()
export class PostLikeServiceDb {
    constructor(
        @InjectRepository(PostLike) private repositry: Repository<PostLike>,
        private em: EntityManager,
    ) {}

    save(data: CreatePostLikeInterface) {
        return this.em.transaction("READ COMMITTED", async (tx) => {
            const likeInDb = await tx.findOne(PostLike, {
                where: { postId: data.postId, userId: data.userId },
            });

            if (likeInDb) {
                throw new ConflictException({ message: "Like already exists" });
            }
            await tx.insert(PostLike, PostLikeMapper.toSave(data));
        });
    }

    async deleteByUserIdAndPostId(userId: number, postId: number) {
        await this.repositry.delete({ userId: userId, postId: postId });
    }

    async existsByUserIdAndPostId(userId: number, postId: number): Promise<boolean> {
        return await this.repositry.exists({ where: { userId: userId, postId: postId } });
    }
}
