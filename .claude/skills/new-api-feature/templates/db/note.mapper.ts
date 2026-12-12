import { Note } from "./note.entity";
import { NoteDomainInterface, NoteInterface } from "./interfaces/note.interfaces";

export class NoteMapper {
    static toDomain(model: Note): NoteDomainInterface {
        return {
            id: model.id,
            userId: model.userId,
            title: model.title,
            text: model.text,
            createdAt: model.createdAt,
        };
    }

    static toSave(data: NoteInterface): Note {
        const model = new Note();

        if (data.id) {
            model.id = data.id;
        }
        model.userId = data.userId;
        model.title = data.title;
        model.text = data.text;
        model.createdAt = data.createdAt;

        return model;
    }
}
