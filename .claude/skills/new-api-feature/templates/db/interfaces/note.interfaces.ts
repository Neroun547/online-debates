// Data passed to NoteServiceDb for saving (id is absent for new records).
export interface NoteInterface {
    id?: number;
    userId: number;
    title: string;
    text: string | null;
    createdAt: Date | string;
}

// Data returned from NoteServiceDb to feature services.
export interface NoteDomainInterface {
    id: number;
    userId: number;
    title: string;
    text: string | null;
    createdAt: Date | string;
}
