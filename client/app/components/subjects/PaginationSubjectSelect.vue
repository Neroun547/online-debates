<script setup lang="ts">
import { useCategoriesStore } from "~/store/categories/categories.store";
import type { SubjectItem } from "~/store/categories/interfaces/get-subjects-response.interface";

const SUBJECT_NAME_MAX_LENGTH = 500;
const USER_SUBJECTS_PAGE_LIMIT = 20;
const USER_SUBJECTS_MAX_PAGES = 10;

const props = defineProps({
    limit: {
        type: Number,
        default: 20,
    },
    categoryId: {
        type: Number,
        default: undefined,
    },
    allowCreate: {
        type: Boolean,
        default: false,
    },
    // The already selected subject. It is shown even when it is not on the loaded pages,
    // while its category is the selected one.
    selectedItem: {
        type: Object as PropType<SubjectItem>,
        default: undefined,
    },
});

const selectedSubjectId = defineModel<number | null>({ default: null });

const { t } = useI18n();
const toast = useToast();

const categoriesStore = useCategoriesStore();

const subjects = ref<SubjectItem[]>([]);
const page = ref(1);
const loading = ref(false);
const isLoadMoreAvailable = ref(false);

const isOpen = ref(false);
const searchTerm = ref("");
const isCreating = ref(false);

let requestId = 0;

const normalizedSearchTerm = computed(() => searchTerm.value.trim());

const hasExactMatch = computed(() => {
    const name = normalizedSearchTerm.value.toLowerCase();

    return subjects.value.some((subject) => subject.name.trim().toLowerCase() === name);
});

const createItem = computed(() => {
    if (
        !props.allowCreate ||
        isCreating.value ||
        !normalizedSearchTerm.value ||
        !isCategorySelected(props.categoryId) ||
        hasExactMatch.value
    ) {
        return false;
    }
    return { position: "bottom" as const, when: "always" as const };
});

function isCategorySelected(categoryId: number | undefined): categoryId is number {
    return categoryId !== -1 && categoryId !== undefined && categoryId !== null;
}

async function loadSubjects(targetPage = 1, reset = false) {
    if (!isCategorySelected(props.categoryId)) {
        return;
    }
    if (loading.value && !reset) {
        return;
    }

    const currentRequestId = ++requestId;

    if (reset) {
        subjects.value = [];
        isLoadMoreAvailable.value = false;
    }

    loading.value = true;

    try {
        const response = await categoriesStore.getSubjects({
            page: targetPage,
            limit: props.limit,
            categoryId: props.categoryId,
        });

        if (currentRequestId !== requestId || !response) {
            return;
        }

        if (reset) {
            const selectedItem = props.selectedItem;

            subjects.value =
                selectedItem &&
                selectedItem.categoryId === props.categoryId &&
                !response.data.some((subject) => subject.id === selectedItem.id)
                    ? [selectedItem, ...response.data]
                    : response.data;
        } else {
            // A subject created here may already be in the list: skip duplicates.
            const loadedIds = new Set(subjects.value.map((subject) => subject.id));

            subjects.value = [
                ...subjects.value,
                ...response.data.filter((subject) => !loadedIds.has(subject.id)),
            ];
        }

        page.value = targetPage;
        isLoadMoreAvailable.value = response.isLoadMoreAvailable;

        if (selectedSubjectId.value === -1) {
            selectedSubjectId.value = subjects.value[0]?.id ?? null;
        }
    } finally {
        if (currentRequestId === requestId) {
            loading.value = false;
        }
    }
}

function loadNextPage() {
    if (!loading.value && isLoadMoreAvailable.value) {
        loadSubjects(page.value + 1);
    }
}

// POST /subjects does not return the created subject, so look it up among the
// user's own subjects in this category: the newest one with the same name.
async function findCreatedSubject(name: string, categoryId: number) {
    let found: SubjectItem | undefined;

    for (let userPage = 1; userPage <= USER_SUBJECTS_MAX_PAGES; userPage++) {
        const response = await categoriesStore.getUserSubjects({
            page: userPage,
            limit: USER_SUBJECTS_PAGE_LIMIT,
            categoryId,
        });

        if (!response) {
            return undefined;
        }
        for (const subject of response.data) {
            if (subject.name === name && (!found || subject.id > found.id)) {
                found = subject;
            }
        }
        if (!response.isLoadMoreAvailable) {
            break;
        }
    }
    return found;
}

function showError(description?: string) {
    toast.add({
        title: t("subjectSelect.createError"),
        description,
        progress: {
            color: "error",
        },
    });
}

async function createSubject(rawName: string) {
    const name = rawName.trim();
    const categoryId = props.categoryId;

    if (!props.allowCreate || isCreating.value || !isCategorySelected(categoryId)) {
        return;
    }
    if (!name) {
        return;
    }

    isCreating.value = true;

    try {
        await categoriesStore.createSubject({ name, categoryId });

        if (categoriesStore.isError) {
            showError(categoriesStore.errorMessage);
            return;
        }

        const createdSubject = await findCreatedSubject(name, categoryId);

        // The category may have changed while the request was in flight.
        if (props.categoryId !== categoryId) {
            return;
        }

        searchTerm.value = "";

        if (!createdSubject) {
            // Created, but could not be found to select it: let the user pick it.
            await loadSubjects(1, true);

            toast.add({
                title: t("subjectSelect.createSuccess"),
                description: t("subjectSelect.createdSelectManually", { name }),
                progress: {
                    color: "warning",
                },
            });
            return;
        }

        if (!subjects.value.some((subject) => subject.id === createdSubject.id)) {
            subjects.value = [createdSubject, ...subjects.value];
        }
        selectedSubjectId.value = createdSubject.id;
        isOpen.value = false;

        toast.add({
            title: t("subjectSelect.createSuccess"),
            description: t("subjectSelect.createdSuccessfully", { name }),
            progress: {
                color: "success",
            },
        });
    } finally {
        isCreating.value = false;
    }
}

watch(
    () => props.categoryId,
    (_, previousCategoryId) => {
        if (previousCategoryId !== undefined && previousCategoryId !== null) {
            selectedSubjectId.value = null;
        }
        searchTerm.value = "";

        loadSubjects(1, true);
    },
    { immediate: true },
);
</script>

<template>
    <USelectMenu
        v-model="selectedSubjectId"
        v-model:open="isOpen"
        v-model:search-term="searchTerm"
        :items="subjects"
        :loading="loading || isCreating"
        :create-item="createItem"
        clear
        value-key="id"
        label-key="name"
        :placeholder="$t('subjectSelect.placeholder')"
        :search-input="{
            placeholder: allowCreate
                ? $t('subjectSelect.searchOrCreatePlaceholder')
                : $t('subjectSelect.searchPlaceholder'),
            maxlength: SUBJECT_NAME_MAX_LENGTH,
        }"
        :ui="{
            placeholder: 'max-sm:text-xs',
        }"
        class="w-full max-sm:text-xs"
        @create="createSubject"
    >
        <template #empty>
            <span class="max-sm:text-xs">
                {{ loading ? $t("loading") + "..." : $t("noSubjectsFound") }}
            </span>
        </template>

        <template #create-item-label="{ item }">
            <span class="flex items-center gap-2 max-sm:text-xs">
                <UIcon name="i-lucide-plus" class="size-4 shrink-0" />
                <span class="truncate">
                    {{ $t("subjectSelect.createSubject", { name: normalizedSearchTerm || item }) }}
                </span>
            </span>
        </template>

        <template #content-bottom>
            <div v-if="isLoadMoreAvailable" class="border-default border-t p-2">
                <UButton
                    :label="$t('subjectSelect.loadMore')"
                    variant="ghost"
                    color="neutral"
                    class="w-full justify-center"
                    :loading="loading"
                    @click.stop="loadNextPage"
                />
            </div>
            <p
                v-if="allowCreate && !normalizedSearchTerm"
                class="border-default border-t px-3 py-2 text-xs text-muted"
            >
                {{ $t("subjectSelect.createHint") }}
            </p>
        </template>
    </USelectMenu>
</template>
