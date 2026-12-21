import type { SubjectItem } from "~/store/categories/interfaces/get-subjects-response.interface";
import type { CategoryItem } from "~/store/categories/interfaces/get-categories-response.interface";
import type { UserInterface } from "~/store/user/interfaces/user-response.interface";

export interface GetPostsResponseItem {
    id: number;
    description: string;
    userId: number;
    subjectId: number;
    categoryId: number;
    subject: SubjectItem;
    category: CategoryItem;
    user: UserInterface;
}

export interface GetPostsResponseInterface {
    currentPage: number;
    take: number;
    total: number;
    items: Array<GetPostsResponseItem>;
}
