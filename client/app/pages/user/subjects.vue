<template>
    <div class="mt-15">
        <CreateSubjectModal
            v-model:is-modal-open="isCreateSubjectModalOpen"
            @created-new="reloadSubjects"
        />
        <div class="flex justify-between items-center max-sm:block">
            <div>
                <h2 class="text-4xl max-md:text-2xl max-sm:text-xl">
                    {{ $t("mySubjects.title") }}
                </h2>
            </div>
            <div class="max-sm:float-end max-sm:mt-10">
                <UButton
                    :label="$t('mySubjects.addNewSubject')"
                    icon="lucide:plus"
                    class="cursor-pointer max-sm:text-xs"
                    @click="openCreateSubjectModal"
                />
            </div>
        </div>
        <div class="max-sm:clear-both" />
        <div class="mt-10">
            <UAlert
                v-if="loadErrorMessage !== undefined && !subjects.length"
                color="error"
                variant="soft"
                :title="$t('mySubjects.couldNotLoadSubjects')"
                :description="loadErrorMessage"
                icon="i-lucide-circle-alert"
            >
                <template #actions>
                    <UButton color="error" variant="soft" size="xs" @click="reloadSubjects">
                        {{ $t("mySubjects.tryAgain") }}
                    </UButton>
                </template>
            </UAlert>

            <UserSubjectsList
                v-else-if="subjects.length"
                :data="subjects"
                :is-delete-button-visible="true"
                :is-edit-button-visible="true"
                @delete="(subject: SubjectItem) => deleteSubject(subject)"
                @update="
                    (subject: { name: string; categoryId: number; id: number }) =>
                        updateSubject(subject)
                "
            />

            <div
                v-else-if="isLoaded"
                class="rounded-xl border border-dashed border-default px-6 py-12 text-center"
            >
                <UIcon name="i-lucide-message-square-dashed" class="mx-auto size-9 text-muted" />
                <h2 class="mt-3 font-semibold text-highlighted">
                    {{ $t("mySubjects.noSubjects") }}
                </h2>
                <p class="mt-1 text-sm text-muted">
                    {{ $t("mySubjects.noSubjectsDescription") }}
                </p>
            </div>

            <LoadMoreButton
                v-if="isLoadMoreAvailable"
                :is-loading="isLoadMoreButtonLoading"
                class="m-auto block mt-15"
                @load-more="incrementPage"
            />
        </div>
    </div>
</template>

<script setup lang="ts">
import UserSubjectsList from "~/components/UserSubjectsList.vue";
import LoadMoreButton from "~/components/LoadMoreButton.vue";
import CreateSubjectModal from "~/components/subjects/CreateSubjectModal.vue";
import { useAppStore } from "~/store/app-store";
import { useCategoriesStore } from "~/store/categories/categories.store";
import type { SubjectItem } from "~/store/categories/interfaces/get-subjects-response.interface";

const { t } = useI18n();

const toast = useToast();

const appStore = useAppStore();
const categoriesStore = useCategoriesStore();

const isCreateSubjectModalOpen = ref(false);
const isLoadMoreButtonLoading = ref(false);
const isLoadMoreAvailable = ref(false);

async function updateSubject(subject: { name: string; categoryId: number; id: number }) {
    await categoriesStore.updateSubject({
        name: subject.name,
        categoryId: subject.categoryId,
        id: subject.id,
    });

    reloadSubjects();

    if (categoriesStore.isError) {
        toast.add({
            title: t("mySubjects.error"),
            description: categoriesStore.errorMessage,
            progress: {
                color: "error",
            },
        });
    } else {
        toast.add({
            title: t("mySubjects.success"),
            description: t("mySubjects.updatedSuccessfully"),
            progress: {
                color: "success",
            },
        });
    }
}

async function deleteSubject(subject: SubjectItem) {
    await categoriesStore.deleteSubjectById(subject.id);

    reloadSubjects();

    if (categoriesStore.isError) {
        toast.add({
            title: t("mySubjects.error"),
            description: categoriesStore.errorMessage,
            progress: {
                color: "error",
            },
        });
    } else {
        toast.add({
            title: t("mySubjects.success"),
            description: t("mySubjects.deletedSuccessfully"),
            progress: {
                color: "success",
            },
        });
    }
}

function openCreateSubjectModal() {
    isCreateSubjectModalOpen.value = true;
}

const page = ref(1);
const limit = ref(20);

const subjects = ref<SubjectItem[]>([]);
const isLoaded = ref(false);
const loadErrorMessage = ref<string>();

async function loadSubjects() {
    const response = await categoriesStore.getUserSubjects({
        page: page.value,
        limit: limit.value,
    });

    if (!response) {
        loadErrorMessage.value = categoriesStore.errorMessage ?? "";
        return;
    }
    loadErrorMessage.value = undefined;
    subjects.value.push(...response.data);
    isLoadMoreAvailable.value = response.isLoadMoreAvailable;
    isLoaded.value = true;
}

function reloadSubjects() {
    appStore.setIsLoading(true);
    subjects.value = [];
    isLoaded.value = false;

    page.value = 1;

    loadSubjects().then(() => {
        appStore.setIsLoading(false);
    });
}

function incrementPage() {
    isLoadMoreButtonLoading.value = true;
    page.value += 1;

    loadSubjects().then(() => {
        isLoadMoreButtonLoading.value = false;
    });
}

onMounted(() => {
    loadSubjects().then(() => {
        appStore.setIsLoading(false);
    });
});
</script>
