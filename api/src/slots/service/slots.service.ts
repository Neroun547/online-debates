import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from "@nestjs/common";
import {
    parseDateForCustomer,
    parseStartTimeAndEndTimeForCustomer,
} from "../utils/utils";
import { SlotsServiceDb } from "src/db/slots/slots.service";
import { UserServiceDb } from "src/db/user/user.service";

@Injectable()
export class SlotsService {
    constructor(
        private slotsServiceDb: SlotsServiceDb,
        private usersServiceDb: UserServiceDb,
    ) {}

    async getSlotsAvailableDatesByUserIdAndSubjectId(
        subjectId: number,
        slotCreatorUserId: number,
        dateFrom: string,
        dateTo: string,
        userId: number,
    ) {
        const userInDb = await this.usersServiceDb.findById(userId);

        if (!userInDb) {
            throw new NotFoundException({ message: "User not found" });
        }
        const data = await this.slotsServiceDb.getAvailableDatesForSlotsByUserIdAndSubjectId(
            slotCreatorUserId,
            subjectId,
            dateFrom,
            dateTo,
        );

        return data.map((item) => ({
            date: parseDateForCustomer(item.startTime, userInDb.timezone),
        }));
    }

    async getSlotsForBooking(params: {
        dateFrom: string;
        dateTo: string;
        subjectId: number;
        authorId: number;
        customerId: number;
    }) {
        if (params.authorId === params.customerId) {
            throw new BadRequestException({
                message: "Customer id and author id cannot be the same",
            });
        }
        const customerInDb = await this.usersServiceDb.findById(params.customerId);

        if (!customerInDb) {
            throw new NotFoundException({ message: "User not found" });
        }
        const authorInDb = await this.usersServiceDb.findById(params.authorId);

        if (!authorInDb) {
            throw new NotFoundException({ message: "User not found" });
        }
        const data = await this.slotsServiceDb.findForBooking({
            dateFrom: params.dateFrom,
            dateTo: params.dateTo,
            userId: params.authorId,
            subjectId: params.subjectId,
        });
        return data.map((item) => {
            const parsedDate = parseStartTimeAndEndTimeForCustomer(
                item.startTime,
                item.endTime,
                customerInDb.timezone,
            );

            return {
                ...item,
                startTime: parsedDate.startTime,
                endTime: parsedDate.endTime,
            };
        });
    }
}
