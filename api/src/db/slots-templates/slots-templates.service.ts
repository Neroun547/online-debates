import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { SlotsTemplates } from "./slots-templates.entity";
import { Repository } from "typeorm";
import {
    SlotsTemplatesDomainInterface,
    SlotsTemplatesInterface,
} from "./interfaces/slots-templates.interface";
import { SlotsTemplatesMapper } from "./slots-templates.mapper";

@Injectable()
export class SlotsTemplatesServiceDb {
    constructor(
        @InjectRepository(SlotsTemplates)
        private repository: Repository<SlotsTemplates>,
    ) {}

    async save(data: SlotsTemplatesInterface) {
        const model = SlotsTemplatesMapper.toSave(data);

        await this.repository.save(model);
    }
    async findByUserIdAndPostId(
        userId: number,
        postId: number,
    ): Promise<SlotsTemplatesDomainInterface[]> {
        const data = await this.repository.find({ where: { userId: userId, postId: postId } });

        return data.map((item) => SlotsTemplatesMapper.toDomain(item));
    }
}
