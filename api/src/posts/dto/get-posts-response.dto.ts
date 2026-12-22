import { UserStatus } from "src/db/user/user.entity";

export interface GetPostsResponseItem {
    postId: number;
    postDescription: string;
    userId: number;
    userStatus: UserStatus;
    userAvatarFilename: string | null;
    subjectId: number;
    subjectName: string;
    categoryId: number;
    categoryName: string;
    categoryEmoji: null | string;
    likesCount: number;
    isUserLiked?: boolean;
}

export interface GetPostsResponseInterface {
    currentPage: number;
    take: number;
    total: number;
    items: Array<GetPostsResponseItem>;
}
