import { PostLikeDomainInterface, CreatePostLikeInterface } from "./interfaces/post-like.interface";
import { PostLike } from "./post-like.entity";

export class PostLikeMapper {
    static toSave(data: CreatePostLikeInterface): PostLike {
        const model = new PostLike();

        model.userId = data.userId;
        model.postId = data.postId;

        return model;
    }

    static toDomain(model: PostLike): PostLikeDomainInterface {
        return {
            id: model.id,
            userId: model.userId,
            postId: model.postId,
        };
    }
}
