import type { CategoryItem } from "~/store/categories/interfaces/get-categories-response.interface";
import type { SubjectItem } from "~/store/categories/interfaces/get-subjects-response.interface";

export interface GetUserPostsResponseItemInterface {
    id: number;
    description: string;
    userId: number;
    subjectId: number;
    categoryId: number;
    subject: SubjectItem;
    category: CategoryItem;
}
