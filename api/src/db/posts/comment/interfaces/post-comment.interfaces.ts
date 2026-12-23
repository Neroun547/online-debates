export interface PostCommentDomainInterface {
    id: number;
    content: string;
    userId: number;
    postId: number;
}

export interface CreatePostCommentInterface {
    content: string;
    userId: number;
    postId: number;
}
