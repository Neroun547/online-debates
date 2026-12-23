import { CategoryDomainInterface } from "src/db/category/interfaces/category.interfaces";
import { SubjectDomainInterface } from "src/db/subjects/interfaces/subject.interfaces";
import { UserDomainInterface } from "src/db/user/interfaces/user.interfaces";
import { PostCommentDomainInterface } from "../comment/interfaces/post-comment.interfaces";

export interface PostInterface {
    id?: number;
    description: string;
    userId: number;
    subjectId: number;
    categoryId: number;
}

export interface PostDomainInterface {
    id: number;
    description: string;
    userId: number;
    subjectId: number;
    categoryId: number;
    user?: UserDomainInterface;
    subject?: SubjectDomainInterface;
    category?: CategoryDomainInterface;
    postsComments?: PostCommentDomainInterface[];
}

// Slot time range in UTC, "yyyy-MM-dd HH:mm:ss".
export interface PostSlotTimeRange {
    startTime: string;
    endTime: string;
}

export interface CreatePostWithSlotsInterface {
    post: PostInterface;
    // Weekly templates with the slots generated from each of them.
    templates: Array<{
        weekday: number;
        startTime: string;
        endTime: string;
        slots: PostSlotTimeRange[];
    }>;
    singleSlots: PostSlotTimeRange[];
}

export interface UpdatePostWithSlotsInterface {
    post: PostInterface;
    templates: Array<{
        weekday: number;
        startTime: string;
        endTime: string;
        slots: PostSlotTimeRange[];
    }>;
    singleSlots: PostSlotTimeRange[];
}
