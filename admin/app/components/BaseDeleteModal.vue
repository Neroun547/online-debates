<template>
    <UModal>
        <template #title>
            <h2>{{ props.title }}</h2>
        </template>
        <template #body>
            <p>{{ props.description }}</p>
        </template>
        <template #footer>
            <div class="flex justify-end w-full">
                <div>
                    <UButton
                        label="Cancel"
                        class="mr-5 cursor-pointer"
                        @click="emit('close', false)"
                    />
                    <UButton
                        label="Delete"
                        color="error"
                        class="cursor-pointer"
                        @click="emit('close', true)"
                    />
                </div>
            </div>
        </template>
    </UModal>
</template>
<script setup lang="ts">
interface Props {
    title: string;
    description: string;
}
const props = defineProps<Props>();
const emit = defineEmits(["close"]);
</script>
