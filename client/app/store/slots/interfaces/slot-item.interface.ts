import type { Time } from "@internationalized/date";

// A weekday of the weekly schedule on the create post page.
export interface SlotItem {
    weekday: number; // 1-7 monday-sunday
    intervals: Array<{
        id: number;
        timeFrom: Time;
        timeTo: Time;
    }>;
    enabled: boolean;
    isError: boolean;
    errorMessage: string;
}
