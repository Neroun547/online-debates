<template>
    <div class="border rounded border-gray-300 shadow p-5">
        <CreateSingleSlotModal
            v-model:is-modal-open="isCreateSingleSlotModalOpen"
            @save="
                (data: { date: CalendarDate; timeFrom: Time; timeTo: Time }) => addSingleSlot(data)
            "
        />
        <DeleteSingleSlotModal
            v-model:is-modal-open="isDeleteSingleSlotModalOpen"
            :start-time="activeDeleteSingleSlot?.startTime"
            :end-time="activeDeleteSingleSlot?.endTime"
            @confirm="deleteSingleSlot"
        />
        <div>
            <h2 class="text-2xl max-md:text-xl">
                {{ $t("createPost.singleSlots") }}
            </h2>
        </div>
        <div class="w-min ml-auto">
            <UButton
                icon="lucide:plus"
                :label="$t('createPost.createSingleSlot')"
                class="cursor-pointer max-md:mt-5 max-md:text-xs"
                :disabled="props.disabled"
                @click="isCreateSingleSlotModalOpen = true"
            />
        </div>
        <div class="mt-10 max-h-[500px] overflow-y-auto">
            <UTable :columns="singleSlotsTableColumns" :data="singleSlots" />
        </div>
    </div>
</template>

<script setup lang="ts">
import type { CalendarDate, Time } from "@internationalized/date";
import type { TableColumn } from "@nuxt/ui";
import CreateSingleSlotModal from "~/components/slots/CreateSingleSlotModal.vue";
import DeleteSingleSlotModal from "~/components/slots/DeleteSingleSlotModal.vue";
import type { SingleSlotItem } from "~/store/slots/interfaces/single-slot-item.interface";

interface Props {
    disabled?: boolean;
}

const props = defineProps<Props>();

// Single slots of the post, sorted by start time.
const singleSlots = defineModel<SingleSlotItem[]>("singleSlots", { required: true });

// Same limit as the API (create-post.dto.ts).
const SINGLE_SLOTS_MAX_COUNT = 100;

const { t } = useI18n();
const toast = useToast();

const UButton = resolveComponent("UButton");

const isCreateSingleSlotModalOpen = ref(false);
const isDeleteSingleSlotModalOpen = ref(false);
const activeDeleteSingleSlot = ref<SingleSlotItem>();

const singleSlotsTableColumns = computed<TableColumn<SingleSlotItem>[]>(() => [
    {
        accessorKey: "startTime",
        header: t("createPost.dateFrom"),
        meta: {
            class: {
                td: "max-md:text-xs",
                th: "max-md:text-xs",
            },
        },
    },
    {
        accessorKey: "endTime",
        header: t("createPost.dateTo"),
        meta: {
            class: {
                td: "max-md:text-xs",
                th: "max-md:text-xs",
            },
        },
    },
    {
        id: "actions",
        meta: {
            class: {
                td: "text-right",
            },
        },
        cell: ({ row }) => {
            return h(UButton, {
                icon: "i-lucide-trash-2",
                color: "",
                class: "bg-red-600 text-white cursor-pointer",
                variant: "ghost",
                size: "xs",
                disabled: props.disabled,
                "aria-label": t("createPost.deleteSingleSlot"),
                onClick: () => {
                    openDeleteSingleSlotModal(row.original);
                },
            });
        },
    },
]);

function showErrorToast(description?: string) {
    toast.add({
        title: t("createPost.error"),
        description,
        progress: {
            color: "error",
        },
    });
}

function openDeleteSingleSlotModal(slot: SingleSlotItem) {
    activeDeleteSingleSlot.value = slot;
    isDeleteSingleSlotModalOpen.value = true;
}

function deleteSingleSlot() {
    const slotToDelete = activeDeleteSingleSlot.value;

    if (slotToDelete) {
        singleSlots.value = singleSlots.value.filter((slot) => slot.id !== slotToDelete.id);
    }
    activeDeleteSingleSlot.value = undefined;
    isDeleteSingleSlotModalOpen.value = false;
}

function addSingleSlot(data: { timeTo: Time; timeFrom: Time; date: CalendarDate }) {
    const date = data.date.toString();
    const timeFrom = data.timeFrom.toString().substring(0, 5);
    const timeTo = data.timeTo.toString().substring(0, 5);
    const timeFromInSeconds = getTimeInSeconds(timeFrom);
    const timeToInSeconds = getTimeInSeconds(timeTo);

    if (singleSlots.value.length >= SINGLE_SLOTS_MAX_COUNT) {
        showErrorToast(t("createPost.singleSlotsLimit", { count: SINGLE_SLOTS_MAX_COUNT }));
        return;
    }
    if (timeFromInSeconds > timeToInSeconds) {
        showErrorToast(t("createPost.timeFromAfterTimeTo", { from: timeFrom, to: timeTo }));
        return;
    }
    if (timeToInSeconds - timeFromInSeconds < SLOT_MIN_DURATION_SECONDS) {
        showErrorToast(t("createPost.slotTooShort"));
        return;
    }
    const conflictSlot = singleSlots.value.find(
        (slot) =>
            slot.date === date &&
            timeFromInSeconds <= getTimeInSeconds(slot.timeTo) &&
            timeToInSeconds >= getTimeInSeconds(slot.timeFrom),
    );

    if (conflictSlot) {
        showErrorToast(
            t("createPost.timeConflict", {
                from: timeFrom,
                to: timeTo,
                conflictFrom: conflictSlot.timeFrom,
                conflictTo: conflictSlot.timeTo,
            }),
        );
        return;
    }
    singleSlots.value = [
        ...singleSlots.value,
        createSingleSlotItem(Date.now(), date, timeFrom, timeTo),
    ].sort((a, b) => a.startTime.localeCompare(b.startTime));

    isCreateSingleSlotModalOpen.value = false;
}
</script>
