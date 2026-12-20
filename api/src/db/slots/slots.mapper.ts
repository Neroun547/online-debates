import { SessionsMapper } from "../sessions/sessions.mapper";
import { SubjectMapper } from "../subjects/subject.mapper";
import { UserMapper } from "../user/user.mapper";
import { SlotsInterface, type SlotDomainInterface } from "./interfaces/slots.interfaces";
import { Slots } from "./slots.entity";

export class SlotsMapper {
    static toDomain(model: Slots): SlotDomainInterface {
        return {
            id: model.id,
            startTime: new Date(model.startTime),
            endTime: new Date(model.endTime),
            userId: model.userId,
            subjectId: model.subjectId,
            slotsTemplateId: model.slotsTemplateId,
            postId: model.postId,
            session: model.session ? SessionsMapper.toDomain(model.session) : undefined,
            user: model.user ? UserMapper.toDomain(model.user) : undefined,
            subject: model.subject ? SubjectMapper.toDomain(model.subject) : undefined,
        };
    }
    static toSave(data: SlotsInterface): Slots {
        const model = new Slots();

        model.startTime = data.startTime;
        model.endTime = data.endTime;
        model.userId = data.userId;
        model.subjectId = data.subjectId;
        model.slotsTemplateId = data.slotsTemplateId;
        if (data.postId !== undefined) {
            model.postId = data.postId;
        }

        return model;
    }
}
