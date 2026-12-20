import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { EntityManager, In, Repository } from "typeorm";
import { Post } from "./post.entity";
import {
    CreatePostWithSlotsInterface,
    PostDomainInterface,
    PostInterface,
    PostSlotTimeRange,
} from "./interfaces/post.interfaces";
import { PostMapper } from "./post.mapper";
import { User } from "../user/user.entity";
import { Slots } from "../slots/slots.entity";
import { SlotsMapper } from "../slots/slots.mapper";
import { SlotsTemplatesMapper } from "../slots-templates/slots-templates.mapper";
import { UpdatePostWithSlotsInterface } from "./interfaces/post.interfaces";
import { SlotsSchedule } from "src/slots/slots.schedule";
import { SlotsTemplates } from "../slots-templates/slots-templates.entity";
import { Sessions } from "../sessions/sessions.entity";
import { single } from "rxjs";

@Injectable()
export class PostsServiceDb {
    constructor(
        @InjectRepository(Post) private repository: Repository<Post>,
        private em: EntityManager,
    ) {}

    async findByIdAndUserId(id: number, userId: number): Promise<PostDomainInterface | null> {
        const post = await this.repository.findOne({
            where: { id: id, userId: userId },
            relations: { category: true, subject: true },
        });

        if (!post) {
            return null;
        }
        return PostMapper.toDomain(post);
    }

    async deleteByIdAndUserId(id: number, userId: number) {
        await this.repository.delete({ id: id, userId: userId });
    }

    async create(data: PostInterface) {
        await this.repository.insert(PostMapper.toSave(data));
    }

    /*
        Creates the post, its weekly templates and slots in one transaction.
        Slots must not overlap any other slot of the same user (in any post):
        - a conflicting single slot fails the whole request (409);
        - a conflicting slot generated from a template is skipped.
        Overlap is inclusive, like countConflictSlotByDateRange: touching ranges conflict.
    */
    async createWithSlots(data: CreatePostWithSlotsInterface): Promise<void> {
        const { post, templates, singleSlots } = data;

        if (templates.length || singleSlots.length) {
            this.em.transaction("READ COMMITTED", async (tx) => {
                // Serialize slot creation per user, so two requests cannot create overlapping slots.
                const userInDb = await tx
                    .createQueryBuilder(User, "user")
                    .setLock("pessimistic_write")
                    .where("user.id = :userId", { userId: post.userId })
                    .getOne();

                if (!userInDb) {
                    throw new NotFoundException({ message: "User not found" });
                }
                const savedPost = await tx.save(PostMapper.toSave(post));
                const slotModels: Slots[] = [];

                for (const range of singleSlots) {
                    slotModels.push(
                        SlotsMapper.toSave({
                            startTime: range.startTime,
                            endTime: range.endTime,
                            userId: post.userId,
                            subjectId: post.subjectId,
                            slotsTemplateId: null,
                            postId: savedPost.id,
                        }),
                    );
                }

                for (const template of templates) {
                    const savedTemplate = await tx.save(
                        SlotsTemplatesMapper.toSave({
                            weekday: template.weekday,
                            startTime: template.startTime,
                            endTime: template.endTime,
                            userId: post.userId,
                            subjectId: post.subjectId,
                            postId: savedPost.id,
                            lastSlotCreation: new Date(),
                        }),
                    );

                    for (const range of template.slots) {
                        slotModels.push(
                            SlotsMapper.toSave({
                                startTime: range.startTime,
                                endTime: range.endTime,
                                userId: post.userId,
                                subjectId: post.subjectId,
                                slotsTemplateId: savedTemplate.id,
                                postId: savedPost.id,
                            }),
                        );
                    }
                }
                await tx.insert(Slots, slotModels);

                return PostMapper.toDomain(savedPost);
            });
        } else {
            await this.repository.save(PostMapper.toSave(post));
        }
    }

    async updateWithSlots(data: UpdatePostWithSlotsInterface) {
        const { post, templates, singleSlots } = data;
        this.em.transaction("READ COMMITTED", async (tx) => {
            const userInDb = await tx
                .createQueryBuilder(User, "user")
                .setLock("pessimistic_write")
                .where("user.id = :userId", { userId: post.userId })
                .getOne();

            if (!userInDb) {
                throw new NotFoundException({ message: "User not found" });
            }
            const slotModels: Array<Slots> = [];

            await tx.update(Post, { id: post.id }, { subjectId: post.subjectId, categoryId: post.categoryId, description: post.description });
            
            for (const slot of singleSlots) {
                slotModels.push(
                    SlotsMapper.toSave({
                        startTime: slot.startTime,
                        endTime: slot.endTime,
                        userId: post.userId,
                        subjectId: post.subjectId,
                        slotsTemplateId: null,
                        postId: post.id,
                    }),
                );
            }
            // Delete schedule before save new
            await tx.delete(SlotsTemplates, { postId: post.id });

            for (const template of templates) {
                const savedTemplate = await tx.save(
                    SlotsTemplatesMapper.toSave({
                        weekday: template.weekday,
                        startTime: template.startTime,
                        endTime: template.endTime,
                        userId: post.userId,
                        subjectId: post.subjectId,
                        postId: post.id,
                        lastSlotCreation: new Date(),
                    }),
                );
                for (const range of template.slots) {
                    slotModels.push(
                        SlotsMapper.toSave({
                            startTime: range.startTime,
                            endTime: range.endTime,
                            userId: post.userId,
                            subjectId: post.subjectId,
                            slotsTemplateId: savedTemplate.id,
                            postId: post.id,
                        }),
                    );
                }
            }
            // Delete old slot before save
            const slotsIds = await tx.sql`SELECT slots.id FROM slots slots LEFT JOIN sessions ON sessions.id=slots.id WHERE slots.postId=${post.id} AND sessions.id IS NULL;`;

            await tx.delete(Slots, { id: In(slotsIds.map(item => item.id)) } );
            await tx.insert(Slots, slotModels);
        });
    }

    async getPosts(filters: {
        take: number;
        page: number;
        userId?: number;
    }): Promise<Array<PostDomainInterface>> {
        const parsedFilters: any = {
            take: filters.take,
            page: filters.page,
        };

        if (typeof filters.userId) {
            parsedFilters.userId = filters.userId;
        }
        const data = await this.repository.find({
            ...parsedFilters,
            take: filters.take,
            skip: (filters.page - 1) * filters.take,
            relations: { category: true, subject: true },
        });

        return data.map((item) => PostMapper.toDomain(item));
    }

    async count(filters: { userId?: number }): Promise<number> {
        const parsedFilters: any = {};

        if (filters.userId) {
            parsedFilters.userId = filters.userId;
        }
        return await this.repository.count({ where: { ...parsedFilters } });
    }

    // Existing slots of the user that may overlap the given ranges, as UTC strings.
    private async findUserSlotRanges(
        tx: EntityManager,
        userId: number,
        ranges: PostSlotTimeRange[],
    ): Promise<PostSlotTimeRange[]> {
        if (!ranges.length) {
            return [];
        }
        const from = ranges.reduce(
            (min, range) => (range.startTime < min ? range.startTime : min),
            ranges[0].startTime,
        );
        const to = ranges.reduce(
            (max, range) => (range.endTime > max ? range.endTime : max),
            ranges[0].endTime,
        );

        return await tx
            .createQueryBuilder(Slots, "slot")
            .select("DATE_FORMAT(slot.startTime, '%Y-%m-%d %H:%i:%s')", "startTime")
            .addSelect("DATE_FORMAT(slot.endTime, '%Y-%m-%d %H:%i:%s')", "endTime")
            .where("slot.userId = :userId", { userId })
            .andWhere("slot.startTime <= :to AND slot.endTime >= :from", { from, to })
            .getRawMany<PostSlotTimeRange>();
    }

    // Ranges are "yyyy-MM-dd HH:mm:ss" strings, so string comparison is chronological.
    private hasConflict(occupied: PostSlotTimeRange[], range: PostSlotTimeRange): boolean {
        return occupied.some(
            (item) => item.startTime <= range.endTime && item.endTime >= range.startTime,
        );
    }
}
