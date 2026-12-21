<template>
    <div class="mt-15">
        <UButton
            to="/user/posts"
            icon="i-lucide-arrow-left"
            color="neutral"
            variant="ghost"
            :label="$t('editPost.backToPosts')"
            class="cursor-pointer max-sm:text-xs"
        />
        <h2 class="mt-5 text-4xl max-md:text-2xl">
            {{ $t("editPost.title") }}
        </h2>

        <p v-if="isNotFound" class="mt-10 text-muted">
            {{ $t("editPost.notFound") }}
        </p>

        <p v-else-if="!post && isLoadError" class="mt-10 text-muted">
            {{ $t("editPost.loadError") }}
        </p>

        <template v-else-if="post">
            <div class="max-w-[300px]">
                <div class="mt-5">
                    <label class="max-sm:text-xs">{{ $t("createPost.category") }}</label>
                    <PaginationCategoriesSelect
                        v-model="selectedCategoryId"
                        :selected-item="post.category"
                        class="mt-2"
                    />
                    <div v-if="isCategoryValidationError" class="text-red-600 mt-2">
                        {{ $t("createPost.categoryRequired") }}
                    </div>
                </div>

                <div v-if="isCategorySelected" class="mt-4">
                    <label class="max-sm:text-xs">{{ $t("createPost.subject") }}</label>
                    <PaginationSubjectSelect
                        v-model="selectedSubjectId"
                        :category-id="selectedCategoryId ?? undefined"
                        :selected-item="post.subject"
                        allow-create
                        class="mt-2"
                    />
                </div>
                <div
                    v-if="isSubjectValidationError && isCategorySelected"
                    class="text-red-600 mt-2"
                >
                    {{ $t("createPost.subjectRequired") }}
                </div>
            </div>

            <div class="mt-6 max-w-[600px]">
                <UFormField
                    :label="$t('createPost.description')"
                    name="description"
                    :hint="`${postDescription.length}/${POST_DESCRIPTION_MAX_LENGTH}`"
                    :ui="{ label: 'max-sm:text-xs font-normal' }"
                >
                    <UTextarea
                        v-model="postDescription"
                        name="description"
                        :placeholder="$t('createPost.descriptionPlaceholder')"
                        :rows="5"
                        :maxlength="POST_DESCRIPTION_MAX_LENGTH"
                        :ui="{ base: 'resize-none' }"
                        class="mt-1 w-full max-sm:text-xs"
                    />
                </UFormField>
            </div>

            <SlotsSchedule
                ref="slotsScheduleRef"
                v-model:slots="slots"
                :disabled="isSaveButtonLoading"
                class="mt-10"
            />

            <SingleSlots
                v-model:single-slots="singleSlots"
                :disabled="isSaveButtonLoading"
                class="mt-10"
            />

            <div class="mt-10 mb-10 flex justify-end gap-3">
                <UButton
                    :label="$t('editPost.cancel')"
                    color="neutral"
                    variant="outline"
                    class="cursor-pointer max-md:text-xs"
                    :disabled="isSaveButtonLoading"
                    @click="fillForm"
                />
                <UButton
                    icon="lucide:save"
                    :label="$t('editPost.save')"
                    class="cursor-pointer max-md:text-xs"
                    :loading="isSaveButtonLoading"
                    @click="savePost"
                />
            </div>
        </template>
    </div>
</template>

<script setup lang="ts">
import { useAppStore } from "~/store/app-store";
import { usePostsStore } from "~/store/posts/posts.store";
import { userAuthGuard } from "~/guards/user-auth.guard";
import PaginationCategoriesSelect from "~/components/subjects/PaginationCategoriesSelect.vue";
import PaginationSubjectSelect from "~/components/subjects/PaginationSubjectSelect.vue";
import SlotsSchedule from "~/components/slots/SlotsSchedule.vue";
import SingleSlots from "~/components/slots/SingleSlots.vue";
import type { SlotItem } from "~/store/slots/interfaces/slot-item.interface";
import type { SingleSlotItem } from "~/store/slots/interfaces/single-slot-item.interface";
import type { GetUserPostResponseInterface } from "~/store/posts/interfaces/get-user-post-response.interface";

const { t } = useI18n();
const route = useRoute();
const toast = useToast();

const appStore = useAppStore();
const postsStore = usePostsStore();

const postId = computed(() => Number(route.params.id));

const post = ref<GetUserPostResponseInterface>();
const isNotFound = ref(false);
const isLoadError = ref(false);
const isSaveButtonLoading = ref(false);

const selectedCategoryId = ref<number | null>(null);
const selectedSubjectId = ref<number | null>(null);

const isCategorySelected = computed(() => isSelectedId(selectedCategoryId.value));
const isSubjectSelected = computed(
    () => isCategorySelected.value && isSelectedId(selectedSubjectId.value),
);

const isCategoryValidationError = ref(false);
const isSubjectValidationError = ref(false);

function isSelectedId(id: number | null | undefined): boolean {
    return id !== null && id !== undefined && id !== -1;
}

const postDescription = ref("");
// Cast: ref() unwraps the Time class and drops its private fields from the type.
const slots = ref(getInitialScheduleSlots()) as Ref<SlotItem[]>;
const singleSlots = ref<SingleSlotItem[]>([]);
const slotsScheduleRef = useTemplateRef<InstanceType<typeof SlotsSchedule>>("slotsScheduleRef");

function showErrorToast(description?: string) {
    toast.add({
        title: t("createPost.error"),
        description,
        progress: {
            color: "error",
        },
    });
}

function validateCategoryAndSubject(): boolean {
    isCategoryValidationError.value = !isCategorySelected.value;
    isSubjectValidationError.value = !isSubjectSelected.value;

    return !isCategoryValidationError.value && !isSubjectValidationError.value;
}

// Puts the loaded post into the form. Also used to discard unsaved changes.
async function fillForm() {
    if (!post.value) {
        return;
    }
    const { categoryId, subjectId } = post.value;

    selectedCategoryId.value = categoryId;
    // PaginationSubjectSelect clears the subject when the category changes:
    // set the subject after it has handled the new category.
    await nextTick();
    selectedSubjectId.value = subjectId;
    isCategoryValidationError.value = false;
    isSubjectValidationError.value = false;

    postDescription.value = post.value.description ?? "";
    slots.value = getScheduleSlotsFromTemplates(post.value.slots ?? []);
    singleSlots.value = (post.value.singleSlots ?? [])
        .map(getSingleSlotItemFromResponse)
        .sort((a, b) => a.startTime.localeCompare(b.startTime));
}

// On an error other than 404 the form keeps the current data, e.g. after saving.
async function loadPost() {
    if (!Number.isInteger(postId.value) || postId.value <= 0) {
        isNotFound.value = true;
        return;
    }
    const response = await postsStore.getUserPost(postId.value);

    if (response.isNotFound) {
        isNotFound.value = true;
        return;
    }
    if (postsStore.isError) {
        isLoadError.value = true;
        showErrorToast(postsStore.errorMessage);
        return;
    }
    // No post and no error: unauthorized, useApiFetch redirects to the login page.
    if (!response.post) {
        return;
    }
    isNotFound.value = false;
    isLoadError.value = false;
    post.value = response.post;
    await fillForm();
}

async function savePost() {
    if (isSaveButtonLoading.value || !post.value || !validateCategoryAndSubject()) {
        return;
    }
    const templateSlots = getTemplateSlotsForRequest(slots.value);

    if (templateSlots.length && !slotsScheduleRef.value?.validate()) {
        showErrorToast(t("createPost.fixScheduleErrors"));
        return;
    }
    isSaveButtonLoading.value = true;

    let isUpdated = false;

    try {
        isUpdated = await postsStore.updatePost(post.value.id, {
            categoryId: Number(selectedCategoryId.value),
            subjectId: Number(selectedSubjectId.value),
            description: postDescription.value.trim(),
            slots: templateSlots,
            singleSlots: getSingleSlotsForRequest(singleSlots.value),
        });
    } finally {
        isSaveButtonLoading.value = false;
    }
    if (postsStore.isError) {
        showErrorToast(getPostErrorMessage(t, postsStore.errorMessage));
        return;
    }
    // Not updated and no error: unauthorized, useApiFetch redirects to the login page.
    if (!isUpdated) {
        return;
    }
    toast.add({
        title: t("createPost.success"),
        description: t("editPost.savedSuccessfully"),
        progress: {
            color: "success",
        },
    });
    // Reload to get the slots as the server saved them.
    await loadPost();
}

// Show the errors again only after the user changes the field.
watch(selectedCategoryId, () => {
    if (isCategoryValidationError.value) {
        isCategoryValidationError.value = !isCategorySelected.value;
    }
});

watch(selectedSubjectId, () => {
    if (isSubjectValidationError.value) {
        isSubjectValidationError.value = !isSubjectSelected.value;
    }
});

// The page component can be reused when only the id in the URL changes.
watch(postId, async () => {
    post.value = undefined;
    isNotFound.value = false;
    isLoadError.value = false;
    await loadPost();
});

onMounted(async () => {
    userAuthGuard();

    await loadPost();
    appStore.setIsLoading(false);
});
</script>
