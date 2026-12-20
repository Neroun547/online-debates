import type {
    CreatePostSingleSlotInterface,
    CreatePostTemplateSlotInterface,
} from "./create-post-request.interface";

// PUT /user/posts/:id.
// slots and singleSlots replace the current schedule and single slots of the post.
export interface UpdatePostRequestInterface {
    categoryId: number;
    subjectId: number;
    description: string;
    slots: CreatePostTemplateSlotInterface[];
    singleSlots: CreatePostSingleSlotInterface[];
}
