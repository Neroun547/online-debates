export interface PostLikeDomainInterface {
    id: number;
    userId: number;
    postId: number;
}

export interface CreatePostLikeInterface {
    id?: number;
    userId: number;
    postId: number;
}
