<template>
    <div class="mt-15">
        <h2 class="text-4xl max-md:text-2xl">
            {{ $t("createPost.title") }}
        </h2>
        <div class="max-w-[300px]">
            <div class="mt-5">
                <label class="max-sm:text-xs">{{ $t("createPost.category") }}</label>
                <PaginationCategoriesSelect v-model="selectedCategoryId" class="mt-2" />

                <div v-if="isCategoryValidationError" class="text-red-600 mt-2">
                    {{ categoryValidationErrorMessage }}
                </div>
            </div>

            <div v-if="isCategorySelected" class="mt-4">
                <label class="max-sm:text-xs">{{ $t("createPost.subject") }}</label>
                <PaginationSubjectSelect
                    v-model="selectedSubjectId"
                    :category-id="selectedCategoryId ?? undefined"
                    allow-create
                    class="mt-2"
                />
                <div v-if="isSubjectValidationError" class="text-red-600 mt-2">
                    {{ subjectValidationErrorMessage }}
                </div>
            </div>
        </div>
        <div v-if="isSubjectSelected" class="mt-4 max-w-[600px]">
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
        <div :class="[isSlotsBlockDisabled ? 'blur-sm' : '']">
            <div class="mt-10">
                <SlotsSchedule
                    ref="slotsScheduleRef"
                    v-model:slots="slots"
                    :disabled="isSlotsBlockDisabled"
                />
            </div>
            <SingleSlots
                v-model:single-slots="singleSlots"
                :disabled="isSlotsBlockDisabled"
                class="mt-10"
            />
            <div class="mt-10 mb-10 flex justify-end">
                <UButton
                    icon="lucide:send"
                    :label="$t('createPost.addPost')"
                    class="cursor-pointer max-md:text-xs"
                    :disabled="!isSubjectSelected"
                    :loading="isCreatePostButtonLoading"
                    @click="createPost"
                />
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { useAppStore } from "~/store/app-store";
import PaginationSubjectSelect from "~/components/subjects/PaginationSubjectSelect.vue";
import PaginationCategoriesSelect from "~/components/subjects/PaginationCategoriesSelect.vue";
import { useSlotsStore } from "~/store/slots/slots.store";
import { usePostsStore } from "~/store/posts/posts.store";
import SlotsSchedule from "~/components/slots/SlotsSchedule.vue";
import SingleSlots from "~/components/slots/SingleSlots.vue";
import type { SlotItem } from "~/store/slots/interfaces/slot-item.interface";
import type { SingleSlotItem } from "~/store/slots/interfaces/single-slot-item.interface";

const { t } = useI18n();

const slotsStore = useSlotsStore();
const postsStore = usePostsStore();
const toast = useToast();

const appStore = useAppStore();

const selectedCategoryId = ref<number | null>(null);
const selectedSubjectId = ref<number | null>(null);

const isCategorySelected = computed(() => isSelectedId(selectedCategoryId.value));
const isSubjectSelected = computed(
    () => isCategorySelected.value && isSelectedId(selectedSubjectId.value),
);

function isSelectedId(id: number | null | undefined): boolean {
    return id !== null && id !== undefined && id !== -1;
}

const postDescription = ref("");

const isCategoryValidationError = ref<boolean>(false);
const categoryValidationErrorMessage = ref<string>("");

const isSubjectValidationError = ref<boolean>(false);
const subjectValidationErrorMessage = ref<string>("");

const isSlotsBlockDisabled = computed(() => !isSubjectSelected.value);

const isCreatePostButtonLoading = ref(false);

const singleSlots = ref<SingleSlotItem[]>([]);

// Cast: ref() unwraps the Time class and drops its private fields from the type.
const slots = ref(getInitialScheduleSlots()) as Ref<SlotItem[]>;
const slotsScheduleRef = useTemplateRef<InstanceType<typeof SlotsSchedule>>("slotsScheduleRef");

function validateCategoryAndSubject(): boolean {
    if (
        selectedCategoryId.value === -1 ||
        selectedCategoryId.value === undefined ||
        selectedCategoryId.value === null
    ) {
        categoryValidationErrorMessage.value = t("createPost.categoryRequired");
        isCategoryValidationError.value = true;
    } else {
        isCategoryValidationError.value = false;
    }
    if (
        selectedSubjectId.value === -1 ||
        selectedSubjectId.value === undefined ||
        selectedSubjectId.value === null
    ) {
        subjectValidationErrorMessage.value = t("createPost.subjectRequired");
        isSubjectValidationError.value = true;
    } else {
        isSubjectValidationError.value = false;
    }
    return !isSubjectValidationError.value && !isCategoryValidationError.value;
}

async function getTemplateSlots() {
    if (selectedSubjectId.value) {
        const response = await slotsStore.getTimeSlots(selectedSubjectId.value);

        if (response && response.length) {
            slots.value = slots.value.map((slot) => {
                const currentSlotInResponse = response.find(
                    (item) => item.weekday === slot.weekday,
                );

                if (currentSlotInResponse) {
                    return {
                        ...currentSlotInResponse,
                    };
                }
                return slot;
            });
        }
    }
}

function setInitialValueToSlots() {
    slots.value = getInitialScheduleSlots();
}

function showErrorToast(description?: string) {
    toast.add({
        title: t("createPost.error"),
        description,
        progress: {
            color: "error",
        },
    });
}

async function resetForm() {
    selectedCategoryId.value = null;
    selectedSubjectId.value = null;
    postDescription.value = "";
    singleSlots.value = [];
    setInitialValueToSlots();

    // The category and subject watchers validate the cleared fields: hide their errors.
    await nextTick();
    isCategoryValidationError.value = false;
    isSubjectValidationError.value = false;
}

async function createPost() {
    if (isCreatePostButtonLoading.value || !validateCategoryAndSubject()) {
        return;
    }
    const templateSlots = getTemplateSlotsForRequest(slots.value);

    if (templateSlots.length && !slotsScheduleRef.value?.validate()) {
        showErrorToast(t("createPost.fixScheduleErrors"));
        return;
    }
    isCreatePostButtonLoading.value = true;

    let isCreated = false;

    try {
        isCreated = await postsStore.createPost({
            categoryId: Number(selectedCategoryId.value),
            subjectId: Number(selectedSubjectId.value),
            description: postDescription.value.trim(),
            slots: templateSlots,
            singleSlots: getSingleSlotsForRequest(singleSlots.value),
        });
    } finally {
        isCreatePostButtonLoading.value = false;
    }
    if (postsStore.isError) {
        showErrorToast(getPostErrorMessage(t, postsStore.errorMessage));
        return;
    }
    // Not created and no error: unauthorized, useApiFetch redirects to the login page.
    if (!isCreated) {
        return;
    }
    toast.add({
        title: t("createPost.success"),
        description: t("createPost.postCreatedSuccessfully"),
        progress: {
            color: "success",
        },
    });
    await resetForm();
}

watch(selectedCategoryId, () => {
    setInitialValueToSlots();
    validateCategoryAndSubject();
});

watch(selectedSubjectId, () => {
    setInitialValueToSlots();
    validateCategoryAndSubject();
    getTemplateSlots();
});

onMounted(() => {
    appStore.setIsLoading(false);
});
</script>
