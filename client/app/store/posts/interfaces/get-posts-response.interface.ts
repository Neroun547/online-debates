import type { UserStatus } from "~/store/user/interfaces/user-response.interface";

// Item of GET /posts and GET /user/posts.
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
    // Returned by the API as a string (COUNT from the database).
    likesCount: number;
    isUserLiked?: boolean;
}

export interface GetPostsResponseInterface {
    currentPage: number;
    take: number;
    total: number;
    items: Array<GetPostsResponseItem>;
}
