import { PostCommentDomainInterface } from "src/db/posts/comment/interfaces/post-comment.interfaces";

export interface GetCommentResponseDto {
    page: number;
    take: number;
    currentPage: number;
    total: number;
    items: PostCommentDomainInterface[];
}
