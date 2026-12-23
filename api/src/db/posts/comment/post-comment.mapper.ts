import {
    CreatePostCommentInterface,
    PostCommentDomainInterface,
} from "./interfaces/post-comment.interfaces";
import { PostComment } from "./post-comment.entity";

export class PostCommentMapper {
    static toDomain(model: PostComment): PostCommentDomainInterface {
        return {
            id: model.id,
            content: model.content,
            userId: model.userId,
            postId: model.postId,
        };
    }
    static toSave(data: CreatePostCommentInterface) {
        const model = new PostComment();

        model.content = data.content;
        model.userId = data.userId;
        model.postId = data.postId;

        return model;
    }
}
