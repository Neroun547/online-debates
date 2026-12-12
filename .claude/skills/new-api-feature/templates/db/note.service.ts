import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Note } from "./note.entity";
import { NoteMapper } from "./note.mapper";
import { NoteDomainInterface, NoteInterface } from "./interfaces/note.interfaces";

// Repository: all queries and writes for the "notes" table.
// Always returns domain types via NoteMapper, never raw entities.
@Injectable()
export class NoteServiceDb {
    constructor(@InjectRepository(Note) private repository: Repository<Note>) {}

    async saveAndReturn(data: NoteInterface): Promise<NoteDomainInterface> {
        const model = NoteMapper.toSave(data);

        return NoteMapper.toDomain(await this.repository.save(model));
    }

    async findByIdAndUserId(id: number, userId: number): Promise<NoteDomainInterface | null> {
        const data = await this.repository.findOne({ where: { id, userId } });

        return data ? NoteMapper.toDomain(data) : null;
    }

    async findByUserId(
        userId: number,
        page: number,
        limit: number,
    ): Promise<NoteDomainInterface[]> {
        const data = await this.repository.find({
            where: { userId },
            order: { createdAt: "DESC" },
            take: limit,
            skip: (page - 1) * limit,
        });

        return data.map((item) => NoteMapper.toDomain(item));
    }

    async findAll(page: number, limit: number): Promise<NoteDomainInterface[]> {
        const data = await this.repository.find({
            order: { createdAt: "DESC" },
            take: limit,
            skip: (page - 1) * limit,
        });

        return data.map((item) => NoteMapper.toDomain(item));
    }

    async countAll(): Promise<number> {
        return await this.repository.count();
    }

    async countByUserId(userId: number): Promise<number> {
        return await this.repository.count({ where: { userId } });
    }

    async deleteByIdAndUserId(id: number, userId: number): Promise<void> {
        await this.repository.delete({ id, userId });
    }
}
