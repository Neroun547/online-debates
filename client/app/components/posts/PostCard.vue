<template>
    <div class="border-t-gray-200 border-t">
        <BookSessionModal
            v-model:is-modal-open="isBookSessionModalOpen"
            v-model:calendar-state="calendarState"
            :is-loading="isSlotsLoading"
            :is-booking-button-loading="isBookingButtonLoading"
            :available-slots="bookingSlots"
            :available-dates="availableDatesForBookingCalendar"
            :default-selected-date="defaultSelectedDate"
            @date-change="loadSlots"
            @book="bookSession"
        />
        <div class="flex mt-5">
            <div>
                <UAvatar
                    icon="i-lucide-user-round"
                    size="3xl"
                    color="primary"
                    class="size-18 shadow ring-4 ring-primary/10"
                    :src="getAvatarFilenamePath(props.item.user.avatarFilename)"
                />
            </div>
            <div class="ml-10 text-sm">
                <p class="mt-5">{{ props.item.description }}</p>
            </div>
        </div>
        <div class="ml-auto block w-max">
            <UButton
                icon="lucide:message-circle"
                class="bg-transparent text-black hover:bg-transparent mr-5 cursor-pointer"
            />
            <UButton
                icon="lucide:thumbs-up"
                class="bg-transparent text-black hover:bg-transparent mr-5 cursor-pointer"
            />
            <UButton
                v-if="!isCustomerAndAuthorTheSame"
                variant="soft"
                icon="lucide:calendar-plus"
                class="cursor-pointer justify-center"
                @click="openBookSessionModal(props.item.user, props.item.subjectId)"
            >
                {{ $t("subjects.bookSession") }}
            </UButton>
        </div>
    </div>
</template>
<script setup lang="ts">
import { getAvatarFilenamePath } from "~/utils/get-avatar-filename-path";
import type { GetPostsResponseItem } from "~/store/posts/interfaces/get-posts-response.interface";
import BookSessionModal from "~/components/subjects/BookSessionModal.vue";
import { useBookSession } from "~/composables/book-session.composable";
import { useUserStore } from "~/store/user/user.store";

interface Props {
    item: GetPostsResponseItem;
}
const props = defineProps<Props>();

const userStore = useUserStore();

const calendarState = ref({
    year: new Date().getFullYear(),
    month: new Date().getMonth() + 1,
});

const {
    bookingSlots,
    isBookingButtonLoading,
    isBookSessionModalOpen,
    isSlotsLoading,
    bookSession,
    loadSlots,
    openBookSessionModal,
    availableDatesForBookingCalendar,
    defaultSelectedDate,
} = useBookSession({
    categoryId: props.item.categoryId,
    subjectId: props.item.subjectId,
    currentCalendarState: calendarState,
});

const isCustomerAndAuthorTheSame = computed(() => props.item.userId === userStore.userId);
</script>
