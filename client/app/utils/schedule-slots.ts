import { Time } from "@internationalized/date";
import type { SlotItem } from "~/store/slots/interfaces/slot-item.interface";
import type { SingleSlotItem } from "~/store/slots/interfaces/single-slot-item.interface";
import type {
    CreatePostSingleSlotInterface,
    CreatePostTemplateSlotInterface,
} from "~/store/posts/interfaces/create-post-request.interface";

// Same limit as the API (posts.service.ts).
export const SLOT_MIN_DURATION_SECONDS = 10 * 60;

// "HH:mm" or "HH:mm:ss" to seconds since midnight.
export function getTimeInSeconds(time: string): number {
    const arr = time.substring(0, 5).split(":");

    return Number(arr[0]) * 60 * 60 + Number(arr[1]) * 60;
}

function getTimeFromStr(time: string): Time {
    const arr = time.substring(0, 5).split(":");

    return new Time(Number(arr[0]), Number(arr[1]), 0);
}

// Weekly schedule with all 7 days disabled and one 10:00-12:00 interval each.
export function getInitialScheduleSlots(): SlotItem[] {
    return [1, 2, 3, 4, 5, 6, 7].map((weekday) => ({
        weekday,
        intervals: [
            {
                id: weekday,
                timeFrom: new Time(10, 0, 0),
                timeTo: new Time(12, 0, 0),
            },
        ],
        enabled: false,
        errorMessage: "",
        isError: false,
    }));
}

// Weekly schedule from the API format. Days without intervals stay disabled.
export function getScheduleSlotsFromTemplates(
    templates: CreatePostTemplateSlotInterface[],
): SlotItem[] {
    let id = 1;

    return getInitialScheduleSlots().map((slot) => {
        const intervals = templates
            .filter((template) => template.weekday === slot.weekday)
            .sort((a, b) => a.startTime.localeCompare(b.startTime))
            .map((template) => ({
                id: id++,
                timeFrom: getTimeFromStr(template.startTime),
                timeTo: getTimeFromStr(template.endTime),
            }));

        return intervals.length ? { ...slot, intervals, enabled: true } : slot;
    });
}

// Enabled days of the weekly schedule in the API format.
export function getTemplateSlotsForRequest(slots: SlotItem[]): CreatePostTemplateSlotInterface[] {
    return slots
        .filter((slot) => slot.enabled)
        .flatMap((slot) =>
            slot.intervals.map((time) => ({
                weekday: slot.weekday,
                startTime: time.timeFrom.toString().substring(0, 5),
                endTime: time.timeTo.toString().substring(0, 5),
            })),
        );
}

export function createSingleSlotItem(
    id: number,
    date: string,
    timeFrom: string,
    timeTo: string,
): SingleSlotItem {
    return {
        id,
        date,
        timeFrom,
        timeTo,
        startTime: `${date} ${timeFrom}`,
        endTime: `${date} ${timeTo}`,
    };
}

// From the API format: yyyy-MM-ddTHH:mm:ss.
export function getSingleSlotItemFromResponse(
    slot: CreatePostSingleSlotInterface & { id: number },
): SingleSlotItem {
    return createSingleSlotItem(
        slot.id,
        slot.startTime.substring(0, 10),
        slot.startTime.substring(11, 16),
        slot.endTime.substring(11, 16),
    );
}

export function getSingleSlotsForRequest(slots: SingleSlotItem[]): CreatePostSingleSlotInterface[] {
    return slots.map((slot) => ({
        startTime: `${slot.date}T${slot.timeFrom}:00`,
        endTime: `${slot.date}T${slot.timeTo}:00`,
    }));
}
