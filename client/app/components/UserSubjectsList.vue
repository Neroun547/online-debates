<template>
    <BaseDeleteModal
        v-model:is-open="isDeleteSubjectModalOpen"
        :confirm-button-text="$t('mySubjects.deleteSubjectModal.confirmButtonText')"
        :title="$t('mySubjects.deleteSubjectModal.title')"
        :content="
            $t('mySubjects.deleteSubjectModal.content', {
                name: activeDeleteSubject?.name,
            })
        "
        @close="isDeleteSubjectModalOpen = false"
        @confirm="deleteSubject"
    />

    <EditSubjectModal
        v-if="activeEditSubject"
        v-model:is-open="isEditSubjectModalOpen"
        :name="activeEditSubject?.name"
        :category-id="activeEditSubject?.categoryId"
        :modal-title="
            $t('mySubjects.editSubjectModal.title', {
                name: activeEditSubject.name,
            })
        "
        @close="isEditSubjectModalOpen = false"
        @update="(newData: { name: string; categoryId: number }) => editSubject(newData)"
    />
    <div class="grid gap-4">
        <article
            v-for="subject in props.data"
            :key="subject.id"
            class="rounded-xl border border-default bg-default p-5 shadow-sm"
        >
            <div class="flex items-start justify-between gap-4">
                <div class="flex min-w-0 items-start gap-3">
                    <span
                        class="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary max-md:size-9"
                    >
                        <span v-if="subject.category?.emoji" class="text-lg">
                            {{ subject.category.emoji }}
                        </span>
                        <UIcon v-else name="i-lucide-message-square-text" class="size-5" />
                    </span>
                    <div class="min-w-0">
                        <h3 class="font-semibold text-highlighted break-words max-md:text-sm">
                            {{ subject.name }}
                        </h3>
                        <p v-if="subject.category" class="mt-1 text-sm text-muted max-sm:text-xs">
                            {{ $t("mySubjects.category") }}:
                            <span class="font-medium">{{ getCategoryName(subject.category) }}</span>
                        </p>
                    </div>
                </div>

                <div
                    v-if="props.isEditButtonVisible || props.isDeleteButtonVisible"
                    class="flex shrink-0 gap-2"
                >
                    <UTooltip v-if="props.isEditButtonVisible" :text="$t('mySubjects.edit')">
                        <UButton
                            icon="i-lucide-pencil"
                            color="neutral"
                            variant="soft"
                            size="sm"
                            class="cursor-pointer"
                            :aria-label="$t('mySubjects.edit')"
                            @click="openEditSubjectModal(subject)"
                        />
                    </UTooltip>
                    <UTooltip v-if="props.isDeleteButtonVisible" :text="$t('mySubjects.delete')">
                        <UButton
                            icon="i-lucide-trash-2"
                            color="error"
                            variant="soft"
                            size="sm"
                            class="cursor-pointer"
                            :aria-label="$t('mySubjects.delete')"
                            @click="openDeleteSubjectModal(subject)"
                        />
                    </UTooltip>
                </div>
            </div>
        </article>
    </div>
</template>

<script setup lang="ts">
import type { SubjectItem } from "~/store/categories/interfaces/get-subjects-response.interface.ts";
import BaseDeleteModal from "./BaseDeleteModal.vue";
import EditSubjectModal from "./subjects/EditSubjectModal.vue";
import type { CategoryItem } from "~/store/categories/interfaces/get-categories-response.interface";

interface Props {
    data: Array<SubjectItem>;
    categoryId?: number;
    isEditButtonVisible?: boolean;
    isDeleteButtonVisible?: boolean;
}

const activeDeleteSubject = ref<SubjectItem>();
const isDeleteSubjectModalOpen = ref<boolean>(false);

const activeEditSubject = ref<SubjectItem>();
const isEditSubjectModalOpen = ref<boolean>(false);

const emit = defineEmits(["delete", "update"]);

const props = defineProps<Props>();

const { locale } = useI18n();

function getCategoryName(category: CategoryItem): string {
    const translates: Record<string, string | undefined> = {
        en: category.translateNameEn,
        uk: category.translateNameUk,
        ru: category.translateNameRu,
    };

    return translates[locale.value] || category.name;
}

function openDeleteSubjectModal(subject: SubjectItem) {
    activeDeleteSubject.value = subject;

    isDeleteSubjectModalOpen.value = true;
}

function openEditSubjectModal(subject: SubjectItem) {
    activeEditSubject.value = subject;
    isEditSubjectModalOpen.value = true;
}

function deleteSubject() {
    emit("delete", activeDeleteSubject.value);
    isDeleteSubjectModalOpen.value = false;
}

function editSubject(data: { name: string; categoryId: number }) {
    emit("update", { ...data, id: activeEditSubject.value?.id });
    isEditSubjectModalOpen.value = false;
}
</script>
