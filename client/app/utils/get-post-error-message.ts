// API error messages (posts.service.ts, post.service.ts) to i18n keys.
const POST_ERROR_KEYS: Record<string, string> = {
    OVERLAPS_WITH_ANOTHER_SLOT: "errors.slots.overlapsWithAnotherSlot",
    NO_AVAILABLE_SLOTS_FOR_POST: "createPost.noAvailableSlots",
    "Single slots overlap": "errors.slots.overlapsWithAnotherSlot",
    "Schedule intervals of the same weekday overlap": "errors.slots.overlapsWithAnotherSlot",
    "Min interval 10 minutes": "createPost.slotTooShort",
    "Single slot must be in the future": "createPost.singleSlotInPast",
};

// Error message of creating or updating a post, translated when it is known.
export function getPostErrorMessage(
    t: (key: string) => string,
    message?: string,
): string | undefined {
    if (message && message.startsWith("Single slot must start within")) {
        return t("createPost.singleSlotTooFar");
    }
    const key = message ? POST_ERROR_KEYS[message] : undefined;

    return key ? t(key) : message;
}
