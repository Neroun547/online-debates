<template>
    <div class="border rounded border-gray-300 shadow">
        <h2 class="text-2xl p-5">{{ $t("createPost.schedule.title") }}</h2>
        <p class="text-sm p-5 pt-0 font-bold italic">
            {{ $t("createPost.schedule.hint") }}
        </p>
        <div v-for="slot in slots" :key="slot.weekday" class="p-5 border-b-gray-300 border-b">
            <div class="flex">
                <UCheckbox
                    v-model="slot.enabled"
                    :disabled="props.disabled"
                    @change="onEnableSlot(slot.weekday)"
                />
                <div class="ml-2">
                    <h2 class="max-md:text-sm">
                        {{ weekDaysMap.get(slot.weekday) }}
                    </h2>
                </div>
            </div>
            <div v-if="slot.enabled">
                <div class="w-max ml-auto">
                    <UButton
                        icon="lucide:plus"
                        size="xs"
                        class="cursor-pointer max-md:mt-5"
                        :label="$t('createPost.addSlot')"
                        :disabled="props.disabled"
                        @click="addTimeToSlot(slot.weekday)"
                    />
                </div>
                <div v-for="time in slot.intervals" :key="time.id">
                    <div
                        class="mt-5 flex items-center max-md:text-xs max-md:flex-col max-md:items-start"
                    >
                        <label>{{ $t("createPost.from") }}</label>
                        <UInputTime
                            v-model="time.timeFrom"
                            :hour-cycle="24"
                            :disabled="props.disabled"
                            class="ml-2 max-md:text-xs max-md:mt-2"
                        />
                        <label class="ml-10 max-md:ml-0 max-md:mt-5">{{
                            $t("createPost.to")
                        }}</label>
                        <UInputTime
                            v-model="time.timeTo"
                            :hour-cycle="24"
                            :disabled="props.disabled"
                            class="ml-2 max-md:text-xs max-md:mt-2"
                        />
                        <div class="ml-5 mt-1 max-md:ml-auto">
                            <UButton
                                icon="lucide:trash-2"
                                size="xs"
                                class="bg-red-600 active:bg-red-600 cursor-pointer hover:bg-red-600"
                                :disabled="props.disabled"
                                @click="deleteTimeFromSlot(slot.weekday, time.id)"
                            />
                        </div>
                    </div>
                </div>
                <div v-if="slot.isError" class="text-red-600 text-sm mt-5">
                    {{ slot.errorMessage }}
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { Time } from "@internationalized/date";
import type { SlotItem } from "~/store/slots/interfaces/slot-item.interface";

interface Props {
    disabled?: boolean;
}

const props = defineProps<Props>();

// Weekly schedule: one item per weekday, see getInitialScheduleSlots().
const slots = defineModel<SlotItem[]>("slots", { required: true });

const { t } = useI18n();

const weekDaysMap = computed(
    () =>
        new Map<number, string>([
            [1, t("createPost.monday")],
            [2, t("createPost.tuesday")],
            [3, t("createPost.wednesday")],
            [4, t("createPost.thursday")],
            [5, t("createPost.friday")],
            [6, t("createPost.saturday")],
            [7, t("createPost.sunday")],
        ]),
);

function getSlot(weekday: number): SlotItem | undefined {
    return slots.value.find((slot) => slot.weekday === weekday);
}

function deleteTimeFromSlot(weekday: number, timeId: number) {
    const slot = getSlot(weekday);

    if (slot?.intervals) {
        slot.intervals = slot.intervals.filter((time) => time.id !== timeId);

        if (slot.intervals.length === 0) {
            slot.enabled = false;
        }
    }
}

function addTimeToSlot(weekday: number) {
    getSlot(weekday)?.intervals.push({
        id: Date.now(),
        timeFrom: new Time(10, 0, 0),
        timeTo: new Time(12, 0, 0),
    });
}

function onEnableSlot(weekday: number) {
    const slot = getSlot(weekday);

    if (slot && !slot.intervals.length) {
        slot.intervals.push({
            id: Date.now(),
            timeFrom: new Time(10, 0, 0),
            timeTo: new Time(12, 0, 0),
        });
    }
}

// Validates the enabled days and sets their error messages.
// false when no day is enabled or some interval is invalid.
function validate(): boolean {
    let isTimeSlotsExists = false;

    for (const slot of slots.value) {
        if (slot.intervals.length && slot.enabled) {
            isTimeSlotsExists = true;

            break;
        }
    }
    if (!isTimeSlotsExists) {
        return false;
    }
    for (const slot of slots.value) {
        if (!slot.enabled) {
            slot.isError = false;
            slot.errorMessage = "";

            continue;
        }
        for (const time of slot.intervals) {
            const timeFromInSeconds = getTimeInSeconds(time.timeFrom.toString());
            const timeToInSeconds = getTimeInSeconds(time.timeTo.toString());

            if (timeFromInSeconds > timeToInSeconds) {
                slot.isError = true;
                slot.errorMessage = t("createPost.timeFromAfterTimeTo", {
                    from: time.timeFrom.toString().substring(0, 5),
                    to: time.timeTo.toString().substring(0, 5),
                });

                return false;
            }
            if (timeToInSeconds - timeFromInSeconds < SLOT_MIN_DURATION_SECONDS) {
                slot.isError = true;
                slot.errorMessage = t("createPost.slotTooShort");

                return false;
            }
            const conflictSlot = slot.intervals.find((item) => {
                const currentTimeFromInSeconds = getTimeInSeconds(item.timeFrom.toString());
                const currentTimeToInSeconds = getTimeInSeconds(item.timeTo.toString());

                if (
                    item.id !== time.id &&
                    ((timeFromInSeconds >= currentTimeFromInSeconds &&
                        timeToInSeconds <= currentTimeToInSeconds) ||
                        (timeFromInSeconds <= currentTimeToInSeconds &&
                            timeToInSeconds >= currentTimeFromInSeconds) ||
                        (timeFromInSeconds <= currentTimeFromInSeconds &&
                            timeToInSeconds >= currentTimeToInSeconds) ||
                        (timeFromInSeconds >= currentTimeFromInSeconds &&
                            timeToInSeconds >= currentTimeToInSeconds &&
                            timeFromInSeconds <= currentTimeToInSeconds))
                ) {
                    return item;
                }
                if (
                    item.id !== time.id &&
                    currentTimeFromInSeconds >= timeFromInSeconds &&
                    currentTimeToInSeconds <= timeToInSeconds
                ) {
                    return item;
                }
            });

            if (conflictSlot) {
                slot.isError = true;
                slot.errorMessage = t("createPost.timeConflict", {
                    from: time.timeFrom.toString().substring(0, 5),
                    to: time.timeTo.toString().substring(0, 5),
                    conflictFrom: conflictSlot.timeFrom.toString().substring(0, 5),
                    conflictTo: conflictSlot.timeTo.toString().substring(0, 5),
                });
                return false;
            }
            slot.isError = false;
            slot.errorMessage = "";
        }
    }
    return true;
}

function mapToWatcher(items: Array<SlotItem>) {
    return items.map((item) => ({
        weekday: item.weekday,
        intervals: item.intervals,
        enabled: item.enabled,
    }));
}
// Map to watcher. Because isError and errorMessage prop make recursion ...
watch(
    () => mapToWatcher(slots.value),
    () => {
        validate();
    },
    { deep: true },
);

defineExpose({ validate });
</script>
