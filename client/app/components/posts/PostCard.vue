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
                    :src="getAvatarFilenamePath(props.item.userAvatarFilename)"
                />
            </div>
            <div class="ml-10 text-sm">
                <p class="text-muted">
                    <span v-if="props.item.categoryEmoji">{{ props.item.categoryEmoji }}</span>
                    {{ props.item.categoryName }} · {{ props.item.subjectName }}
                </p>
                <p class="mt-5 whitespace-pre-line break-words">{{ props.item.postDescription }}</p>
            </div>
        </div>
        <div class="ml-auto block w-max">
            <ULink :to="'/posts/' + props.item.postId + '/comments'">
                <UButton
                    icon="lucide:message-circle"
                    class="bg-transparent text-black hover:bg-transparent mr-5 cursor-pointer active:bg-transparent"
                    />
            </ULink>
            <UButton
                icon="lucide:thumbs-up"
                :class="
                    props.item.isUserLiked
                        ? 'bg-transparent text-primary hover:bg-transparent mr-5 cursor-pointer active:bg-transparent'
                        : 'bg-transparent text-black hover:bg-transparent mr-5 cursor-pointer active:bg-transparent'
                "
                @click="props.item.isUserLiked ? removeLike() : createLike()"
            >
                {{ props.item.likesCount }}
            </UButton>
            <UButton
                v-if="!isCustomerAndAuthorTheSame"
                variant="soft"
                icon="lucide:calendar-plus"
                class="cursor-pointer justify-center"
                @click="openBookSessionModal({ id: props.item.userId }, props.item.subjectId)"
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
import { usePostsStore } from "~/store/posts/posts.store";

interface Props {
    item: GetPostsResponseItem;
}
const props = defineProps<Props>();
const emits = defineEmits(["like-switch"]);

const postStore = usePostsStore();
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

async function createLike() {
    await postStore.createLike(props.item.postId);

    emits("like-switch", props.item.postId);
}

async function removeLike() {
    await postStore.removeLike(props.item.postId);

    emits("like-switch", props.item.postId);
}
</script>
