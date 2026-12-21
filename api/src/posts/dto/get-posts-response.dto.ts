import { CategoryDomainInterface } from "src/db/category/interfaces/category.interfaces";
import { SubjectDomainInterface } from "src/db/subjects/interfaces/subject.interfaces";
import { UserDomainInterface } from "src/db/user/interfaces/user.interfaces";

export interface GetPostsResponseItem {
    id: number;
    description: string;
    userId: number;
    subjectId: number;
    categoryId: number;
    subject?: SubjectDomainInterface;
    category?: CategoryDomainInterface;
    user?: UserDomainInterface;
}

export interface GetPostsResponseInterface {
    currentPage: number;
    take: number;
    total: number;
    items: Array<GetPostsResponseItem>;
}
