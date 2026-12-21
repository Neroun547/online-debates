import type { CategoryItem } from "~/store/categories/interfaces/get-categories-response.interface";
import type { SubjectItem } from "~/store/categories/interfaces/get-subjects-response.interface";
import type {
    CreatePostSingleSlotInterface,
    CreatePostTemplateSlotInterface,
} from "./create-post-request.interface";

// GET /user/posts/:id
export interface GetUserPostResponseInterface {
    id: number;
    description: string;
    categoryId: number;
    subjectId: number;
    category: CategoryItem;
    subject: SubjectItem;
    // Weekly schedule, in the same format as in the create request.
    slots: CreatePostTemplateSlotInterface[];
    // Future single slots of the post.
    singleSlots: Array<CreatePostSingleSlotInterface & { id: number }>;
}
