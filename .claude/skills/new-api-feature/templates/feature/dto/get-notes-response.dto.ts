import { NoteDomainInterface } from "src/db/note/interfaces/note.interfaces";

export interface GetNotesResponseDto {
    data: NoteDomainInterface[];
    isLoadMoreAvailable: boolean;
}
