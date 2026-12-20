// A single slot in the post form. It is sent to the API when the post is saved.
export interface SingleSlotItem {
    id: number;
    date: string; // yyyy-MM-dd
    timeFrom: string; // HH:mm
    timeTo: string; // HH:mm
    startTime: string; // yyyy-MM-dd HH:mm, for display
    endTime: string; // yyyy-MM-dd HH:mm, for display
}
