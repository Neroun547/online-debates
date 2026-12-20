<template>
    <UModal v-model:open="isModalOpen" :title="$t('createPost.CreateSingleSlotModal.title')">
        <template #body>
            <div class="w-max ml-auto mt-5 flex max-sm:flex-col">
                <div class="max-sm:flex max-sm:justify-between">
                    <label for="" class="mr-2">
                        {{ $t("createPost.CreateSingleSlotModal.timeFrom") }}
                    </label>
                    <UInputTime
                        v-model="timeFrom"
                        :hour-cycle="24"
                        required
                        class="mr-5 max-sm:mr-0"
                    />
                </div>

                <div class="max-sm:mt-5 max-sm:flex max-sm:justify-between">
                    <label for="" class="mr-2">
                        {{ $t("createPost.CreateSingleSlotModal.timeTo") }}
                    </label>
                    <UInputTime v-model="timeTo" :hour-cycle="24" required />
                </div>
            </div>
            <UCalendar
                v-model="date"
                class="mt-5"
                required
                :locale="locale"
                :min-value="minDate"
                :max-value="maxDate"
            />
        </template>
        <template #footer>
            <div class="block w-max ml-auto">
                <UButton
                    :label="$t('createPost.CreateSingleSlotModal.save')"
                    class="cursor-pointer max-sm:text-xs"
                    @click="save"
                />
            </div>
        </template>
    </UModal>
</template>

<script setup lang="ts">
import { CalendarDate, Time } from "@internationalized/date";

const { locale } = useI18n();

const now = new Date();

const isModalOpen = defineModel<boolean>("isModalOpen");

const emit = defineEmits(["save"]);

const minDate = new CalendarDate(now.getFullYear(), now.getMonth() + 1, now.getDate());
// The API accepts single slots up to 3 months ahead.
const maxDate = minDate.add({ months: 3 });
const date = shallowRef(minDate);
const timeFrom = shallowRef(new Time(10, 0, 0));
const timeTo = shallowRef(new Time(12, 0, 0));

function save() {
    emit("save", {
        date: date.value,
        timeFrom: timeFrom.value,
        timeTo: timeTo.value,
    });
}
</script>
