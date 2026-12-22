import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { DateTime } from "luxon";
import { CreatePostDto } from "../dto/create-post.dto";
import { CreateSingleSlotDto } from "../dto/create-single-slot.dto";
import { SlotItemInTemplateDto } from "../dto/slot-item-template.dto";
import { PostsServiceDb } from "src/db/posts/post.service";
import {
    CreatePostWithSlotsInterface,
    PostDomainInterface,
    PostSlotTimeRange,
} from "src/db/posts/interfaces/post.interfaces";
import { CategoryServiceDb } from "src/db/category/category.service";
import { SubjectServiceDb } from "src/db/subjects/subject.service";
import { UserServiceDb } from "src/db/user/user.service";
import { getSecondsFromTime } from "src/slots/utils/utils";
import type { GetPostForEditResponseInterface } from "../dto/get-post-for-edit-response.dto";
import { SlotsServiceDb } from "src/db/slots/slots.service";
import { SlotsTemplatesServiceDb } from "src/db/slots-templates/slots-templates.service";
import { UpdatePostDto } from "../dto/update-post.dto";
import type {
    GetPostsResponseInterface,
    GetPostsResponseItem,
} from "../dto/get-posts-response.dto";
import { PostLikeServiceDb } from "src/db/posts-likes/post-like.service";

const SLOTS_GENERATION_MONTHS = 3;
const MIN_SLOT_DURATION_SECONDS = 600; // 10 minutes
const DB_DATE_TIME_FORMAT = "yyyy-MM-dd HH:mm:ss";

@Injectable()
export class PostsService {
    constructor(
        private postServiceDb: PostsServiceDb,
        private categoryServiceDb: CategoryServiceDb,
        private subjectServiceDb: SubjectServiceDb,
        private userServiceDb: UserServiceDb,
        private slotsServiceDb: SlotsServiceDb,
        private slotsTemplateServiceDb: SlotsTemplatesServiceDb,
        private postLikeServiceDb: PostLikeServiceDb,
    ) {}

    /*
        Creates a post with its slots:
        - weekly templates (data.slots) are saved for the post, and slots are generated
          from them for the next SLOTS_GENERATION_MONTHS months in the user's timezone;
        - one-off slots (data.singleSlots) are saved as they are.
        All times are stored in UTC.
    */
    async savePost(data: CreatePostDto, userId: number): Promise<void> {
        const templates = data.slots ?? [];
        const singleSlots = data.singleSlots ?? [];

        if (templates.length) {
            this.validateTemplates(templates);
        }
        const [countCategories, countSubjects, user] = await Promise.all([
            this.categoryServiceDb.countById(data.categoryId),
            this.subjectServiceDb.countByCategoryIdAndId(data.categoryId, data.subjectId),
            this.userServiceDb.findById(userId),
        ]);

        if (countCategories <= 0) {
            throw new NotFoundException({ message: "Category not found" });
        }
        if (countSubjects <= 0) {
            throw new NotFoundException({ message: "Subject not found" });
        }
        if (!user) {
            throw new NotFoundException({ message: "User not found" });
        }
        if (!DateTime.now().setZone(user.timezone).isValid) {
            throw new BadRequestException({ message: "User timezone is invalid" });
        }
        const now = DateTime.utc();
        const generationEnd = now.plus({ months: SLOTS_GENERATION_MONTHS });

        const postData: CreatePostWithSlotsInterface = {
            post: {
                description: data.description,
                userId: userId,
                subjectId: data.subjectId,
                categoryId: data.categoryId,
            },
            templates: templates.map((template) => ({
                weekday: template.weekday,
                startTime: template.startTime,
                endTime: template.endTime,
                slots: this.generateTemplateSlots(template, user.timezone, now, generationEnd),
            })),
            singleSlots: this.parseSingleSlots(singleSlots, user.timezone, now, generationEnd),
        };

        await this.postServiceDb.createWithSlots(postData);
    }

    async getUserPosts(filters: { page: number; take: number; userId: number }): Promise<{
        data: Array<GetPostsResponseItem>;
        isLoadMoreAvailable: boolean;
    }> {
        const posts = await this.postServiceDb.getPosts(filters);
        const postsCount = await this.postServiceDb.count({ userId: filters.userId });

        return {
            data: posts,
            isLoadMoreAvailable: postsCount > filters.page * filters.take,
        };
    }

    async deletePost(id: number, userId: number) {
        await this.postServiceDb.deleteByIdAndUserId(id, userId);
    }

    async getPostForEdit(id: number, userId: number): Promise<GetPostForEditResponseInterface> {
        const postInDb = await this.postServiceDb.findByIdAndUserId(id, userId);

        if (!postInDb || !postInDb.category || !postInDb.subject) {
            throw new NotFoundException({ message: "Post not found" });
        }
        const singleSlots = await this.slotsServiceDb.findSingleSlotsByPostIdAndUserId(id, userId);
        const templateSlots = await this.slotsTemplateServiceDb.findByUserIdAndPostId(userId, id);

        return {
            id: postInDb.id,
            description: postInDb.description,
            categoryId: postInDb.categoryId,
            subjectId: postInDb.subjectId,
            category: postInDb.category,
            subject: postInDb.subject,
            slots: templateSlots,
            singleSlots: singleSlots,
        };
    }

    async updatePost(id: number, userId: number, data: UpdatePostDto) {
        const postInDb = await this.postServiceDb.findByIdAndUserId(id, userId);

        if (!postInDb) {
            throw new NotFoundException({ message: "Post not found" });
        }
        const templates = data.slots ?? [];
        const singleSlots = data.singleSlots ?? [];

        if (templates.length) {
            this.validateTemplates(templates);
        }
        const [countCategories, countSubjects, user] = await Promise.all([
            this.categoryServiceDb.countById(data.categoryId),
            this.subjectServiceDb.countByCategoryIdAndId(data.categoryId, data.subjectId),
            this.userServiceDb.findById(userId),
        ]);

        if (countCategories <= 0) {
            throw new NotFoundException({ message: "Category not found" });
        }
        if (countSubjects <= 0) {
            throw new NotFoundException({ message: "Subject not found" });
        }
        if (!user) {
            throw new NotFoundException({ message: "User not found" });
        }
        if (!DateTime.now().setZone(user.timezone).isValid) {
            throw new BadRequestException({ message: "User timezone is invalid" });
        }
        const now = DateTime.utc();
        const generationEnd = now.plus({ months: SLOTS_GENERATION_MONTHS });

        const postData: CreatePostWithSlotsInterface = {
            post: {
                id: id,
                description: data.description,
                userId: userId,
                subjectId: data.subjectId,
                categoryId: data.categoryId,
            },
            templates: templates.map((template) => ({
                weekday: template.weekday,
                startTime: template.startTime,
                endTime: template.endTime,
                slots: this.generateTemplateSlots(template, user.timezone, now, generationEnd),
            })),
            singleSlots: this.parseSingleSlots(singleSlots, user.timezone, now, generationEnd),
        };

        await this.postServiceDb.updateWithSlots(postData);
    }

    async getPosts(
        filters: { page: number; take: number },
        userId?: number,
    ): Promise<GetPostsResponseInterface> {
        const data = await this.postServiceDb.getPosts({
            page: filters.page,
            take: filters.take,
        });
        const total = await this.postServiceDb.count();

        return {
            currentPage: filters.page,
            take: filters.take,
            total: total,
            items: userId
                ? await Promise.all(
                      data.map(async (item) => ({
                          ...item,
                          isUserLiked: userId
                              ? await this.postLikeServiceDb.existsByUserIdAndPostId(
                                    userId,
                                    item.postId,
                                )
                              : false,
                      })),
                  )
                : data,
        };
    }

    private validateTemplates(templates: SlotItemInTemplateDto[]): void {
        for (const template of templates) {
            const start = getSecondsFromTime(template.startTime);
            const end = getSecondsFromTime(template.endTime);

            if (end <= start) {
                throw new BadRequestException({
                    message: "End time must be greater than start time",
                });
            }
            if (end - start < MIN_SLOT_DURATION_SECONDS) {
                throw new BadRequestException({ message: "Min interval 10 minutes" });
            }
        }
        // Intervals of the same weekday must not overlap (touching counts as overlap).
        for (let i = 0; i < templates.length; i++) {
            for (let j = i + 1; j < templates.length; j++) {
                const a = templates[i];
                const b = templates[j];

                if (
                    a.weekday === b.weekday &&
                    getSecondsFromTime(a.startTime) <= getSecondsFromTime(b.endTime) &&
                    getSecondsFromTime(a.endTime) >= getSecondsFromTime(b.startTime)
                ) {
                    throw new BadRequestException({
                        message: "Schedule intervals of the same weekday overlap",
                    });
                }
            }
        }
    }

    // Weekly occurrences of the template from today until generationEnd, skipping past ones.
    private generateTemplateSlots(
        template: SlotItemInTemplateDto,
        timezone: string,
        now: DateTime,
        generationEnd: DateTime,
    ): PostSlotTimeRange[] {
        const today = now.setZone(timezone).startOf("day");
        // weekday: 1 = Monday ... 7 = Sunday, same as luxon.
        let date = today.plus({ days: (template.weekday - today.weekday + 7) % 7 });
        const slots: PostSlotTimeRange[] = [];

        while (date < generationEnd) {
            const startTime = this.toUtc(date, template.startTime, timezone);
            const endTime = this.toUtc(date, template.endTime, timezone);

            // Around DST changes local times can shift: keep only real, long enough ranges.
            if (
                startTime.isValid &&
                endTime.isValid &&
                startTime > now &&
                endTime.diff(startTime).as("seconds") >= MIN_SLOT_DURATION_SECONDS
            ) {
                slots.push({
                    startTime: startTime.toFormat(DB_DATE_TIME_FORMAT),
                    endTime: endTime.toFormat(DB_DATE_TIME_FORMAT),
                });
            }
            date = date.plus({ weeks: 1 });
        }
        return slots;
    }

    private toUtc(date: DateTime, time: string, timezone: string): DateTime {
        return DateTime.fromFormat(`${date.toFormat("yyyy-MM-dd")} ${time}`, "yyyy-MM-dd HH:mm", {
            zone: timezone,
        }).toUTC();
    }

    private parseSingleSlots(
        singleSlots: CreateSingleSlotDto[],
        timezone: string,
        now: DateTime,
        generationEnd: DateTime,
    ): PostSlotTimeRange[] {
        const ranges = singleSlots.map((slot) => {
            const startTime = DateTime.fromISO(slot.startTime, { zone: timezone }).toUTC();
            const endTime = DateTime.fromISO(slot.endTime, { zone: timezone }).toUTC();

            if (!startTime.isValid || !endTime.isValid) {
                throw new BadRequestException({ message: "Invalid single slot date" });
            }
            if (endTime <= startTime) {
                throw new BadRequestException({
                    message: "End time must be greater than start time",
                });
            }
            if (endTime.diff(startTime).as("seconds") < MIN_SLOT_DURATION_SECONDS) {
                throw new BadRequestException({ message: "Min interval 10 minutes" });
            }
            if (startTime <= now) {
                throw new BadRequestException({ message: "Single slot must be in the future" });
            }
            if (startTime > generationEnd) {
                throw new BadRequestException({
                    message: `Single slot must start within ${SLOTS_GENERATION_MONTHS} months`,
                });
            }
            return {
                startTime: startTime.toFormat(DB_DATE_TIME_FORMAT),
                endTime: endTime.toFormat(DB_DATE_TIME_FORMAT),
            };
        });

        for (let i = 0; i < ranges.length; i++) {
            for (let j = i + 1; j < ranges.length; j++) {
                if (
                    ranges[i].startTime <= ranges[j].endTime &&
                    ranges[i].endTime >= ranges[j].startTime
                ) {
                    throw new BadRequestException({ message: "Single slots overlap" });
                }
            }
        }
        return ranges;
    }
}
