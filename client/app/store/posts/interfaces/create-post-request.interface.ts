export interface CreatePostTemplateSlotInterface {
    weekday: number; // 1-7 monday-sunday
    startTime: string; // HH:mm
    endTime: string; // HH:mm
}

export interface CreatePostSingleSlotInterface {
    // yyyy-MM-ddTHH:mm:ss in the user's timezone
    startTime: string;
    endTime: string;
}

export interface CreatePostRequestInterface {
    categoryId: number;
    subjectId: number;
    description: string;
    slots: CreatePostTemplateSlotInterface[];
    singleSlots: CreatePostSingleSlotInterface[];
}
