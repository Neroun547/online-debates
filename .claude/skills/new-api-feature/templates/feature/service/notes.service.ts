import { Injectable, NotFoundException } from "@nestjs/common";
import { NoteServiceDb } from "src/db/note/note.service";
import { NoteDomainInterface } from "src/db/note/interfaces/note.interfaces";
import { SaveNoteDto } from "../dto/save-note.dto";
import { GetNotesResponseDto } from "../dto/get-notes-response.dto";

// Business logic for notes. Talks to the database only through NoteServiceDb.
@Injectable()
export class NotesService {
    constructor(private noteServiceDb: NoteServiceDb) {}

    async create(userId: number, body: SaveNoteDto): Promise<NoteDomainInterface> {
        return await this.noteServiceDb.saveAndReturn({
            userId,
            title: body.title,
            text: body.text ?? null,
            createdAt: new Date(),
        });
    }

    async getById(userId: number, id: number): Promise<NoteDomainInterface> {
        const note = await this.noteServiceDb.findByIdAndUserId(id, userId);

        if (!note) {
            throw new NotFoundException("Note not found");
        }
        return note;
    }

    async getList(userId: number, page: number, limit: number): Promise<GetNotesResponseDto> {
        const [data, count] = await Promise.all([
            this.noteServiceDb.findByUserId(userId, page, limit),
            this.noteServiceDb.countByUserId(userId),
        ]);

        return {
            data,
            isLoadMoreAvailable: count > page * limit,
        };
    }

    async getListForAdmin(
        page: number,
        limit: number,
    ): Promise<{ data: NoteDomainInterface[]; count: number }> {
        const [data, count] = await Promise.all([
            this.noteServiceDb.findAll(page, limit),
            this.noteServiceDb.countAll(),
        ]);

        return { data, count };
    }

    async delete(userId: number, id: number): Promise<void> {
        await this.getById(userId, id);
        await this.noteServiceDb.deleteByIdAndUserId(id, userId);
    }
}
