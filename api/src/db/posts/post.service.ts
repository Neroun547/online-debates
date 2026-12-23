import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { EntityManager, In, Repository } from "typeorm";
import { Post } from "./post.entity";
import {
    CreatePostWithSlotsInterface,
    PostDomainInterface,
    PostInterface,
} from "./interfaces/post.interfaces";
import { PostMapper } from "./post.mapper";
import { User, UserStatus } from "../user/user.entity";
import { Slots } from "../slots/slots.entity";
import { SlotsMapper } from "../slots/slots.mapper";
import { SlotsTemplatesMapper } from "../slots-templates/slots-templates.mapper";
import { UpdatePostWithSlotsInterface } from "./interfaces/post.interfaces";
import { SlotsTemplates } from "../slots-templates/slots-templates.entity";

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
        return this.em.transaction("READ COMMITTED", async (tx) => {
            const userInDb = await tx
                .createQueryBuilder(User, "user")
                .setLock("pessimistic_write")
                .where("user.id = :userId", { userId: post.userId })
                .getOne();

            if (!userInDb) {
                throw new NotFoundException({ message: "User not found" });
            }
            const slotModels: Array<Slots> = [];

            await tx.update(
                Post,
                { id: post.id },
                {
                    subjectId: post.subjectId,
                    categoryId: post.categoryId,
                    description: post.description,
                },
            );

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
            const slotsIds: Array<{ id: number }> =
                await tx.sql`SELECT slots.id FROM slots slots LEFT JOIN sessions ON sessions.id=slots.id WHERE slots.postId=${post.id} AND sessions.id IS NULL;`;

            await tx.delete(Slots, { id: In(slotsIds.map((item) => item.id)) });
            await tx.insert(Slots, slotModels);
        });
    }

    async getPosts(filters: { take: number; page: number; userId?: number }): Promise<
        Array<{
            postId: number;
            postDescription: string;
            userId: number;
            userStatus: UserStatus;
            userAvatarFilename: string | null;
            subjectId: number;
            subjectName: string;
            categoryId: number;
            categoryName: string;
            categoryEmoji: null | string;
            likesCount: number;
        }>
    > {
        const parsedFilters: any = {
            take: filters.take,
            page: filters.page,
        };

        if (typeof filters.userId) {
            parsedFilters.userId = filters.userId;
        }
        const data = await this.repository.sql`SELECT 
          posts.id as 'postId', 
          posts.description as 'postDescription',
          users.id as 'userId',
          users.status as 'userStatus',
          users.avatarFilename as 'userAvatarFilename',
          subjects.id as 'subjectId',
          subjects.name as 'subjectName',
          categories.id as 'categoryId',
          categories.name as 'categoryName',
          categories.emoji as 'categoryEmoji',   
          (SELECT COUNT(posts_likes.id) FROM posts_likes WHERE posts_likes.postId=posts.id) as likesCount FROM posts 
          LEFT JOIN users ON users.id=posts.userId 
          LEFT JOIN subjects ON subjects.id=posts.subjectId 
          LEFT JOIN categories ON categories.id=posts.categoryId 
          LEFT JOIN posts_likes ON posts_likes.postId=posts.id LIMIT ${filters.take} OFFSET ${(filters.page - 1) * filters.take};`;

        if (!data) {
            return [];
        }
        return data.map((item) => ({ ...item, likesCount: Number(item.likesCount) }));
    }

    async count(filters?: { userId?: number }): Promise<number> {
        const parsedFilters: any = {};

        if (filters && filters.userId) {
            parsedFilters.userId = filters.userId;
        }
        return await this.repository.count({ where: { ...parsedFilters } });
    }
}
