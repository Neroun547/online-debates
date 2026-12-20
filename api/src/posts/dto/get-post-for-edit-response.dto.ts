import { CategoryDomainInterface } from "src/db/category/interfaces/category.interfaces";
import { SlotsTemplatesDomainInterface } from "src/db/slots-templates/interfaces/slots-templates.interface";
import { SlotDomainInterface } from "src/db/slots/interfaces/slots.interfaces";
import { SubjectDomainInterface } from "src/db/subjects/interfaces/subject.interfaces";

export interface GetPostForEditResponseInterface {
    id: number;
    description: string;
    categoryId: number;
    subjectId: number;
    category: CategoryDomainInterface;
    subject: SubjectDomainInterface;
    // Weekly schedule, in the same format as in the create request.
    slots: SlotsTemplatesDomainInterface[];
    // Future single slots of the post.
    singleSlots: SlotDomainInterface[];
}
