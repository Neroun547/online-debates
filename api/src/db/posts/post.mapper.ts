import { CategoryMapper } from "../category/category.mapper";
import { CategoryDomainInterface } from "../category/interfaces/category.interfaces";
import { SubjectDomainInterface } from "../subjects/interfaces/subject.interfaces";
import { SubjectMapper } from "../subjects/subject.mapper";
import { UserDomainInterface } from "../user/interfaces/user.interfaces";
import { UserMapper } from "../user/user.mapper";
import { PostCommentDomainInterface } from "./comment/interfaces/post-comment.interfaces";
import { PostCommentMapper } from "./comment/post-comment.mapper";
import { PostDomainInterface, PostInterface } from "./interfaces/post.interfaces";
import { Post } from "./post.entity";

export class PostMapper {
    static toDomain(model: Post): PostDomainInterface {
        let domainUser: UserDomainInterface | undefined = undefined;
        let domainSubject: SubjectDomainInterface | undefined = undefined;
        let domainCategory: CategoryDomainInterface | undefined = undefined;
        let domainPostsComments: PostCommentDomainInterface[] | undefined = undefined;
        // Relations are mapped only when they were loaded with the query.
        if (model.user) {
            domainUser = UserMapper.toDomain(model.user);
        }
        if (model.subject) {
            domainSubject = SubjectMapper.toDomain(model.subject);
        }
        if (model.category) {
            domainCategory = CategoryMapper.toDomain(model.category);
        }
        if (model.postsComments) {
            domainPostsComments = model.postsComments.map((item) =>
                PostCommentMapper.toDomain(item),
            );
        }
        return {
            id: model.id,
            description: model.description,
            userId: model.userId,
            subjectId: model.subjectId,
            categoryId: model.categoryId,
            user: domainUser,
            subject: domainSubject,
            category: domainCategory,
            postsComments: domainPostsComments,
        };
    }

    static toSave(data: PostInterface): Post {
        const model = new Post();

        if (data.id) {
            model.id = data.id;
        }
        model.description = data.description;
        model.userId = data.userId;
        model.subjectId = data.subjectId;
        model.categoryId = data.categoryId;

        return model;
    }
}
