<template>
    <div>
        <ul v-if="props.categories" class="list-disc mt-10 grid grid-cols-4">
            <li
                v-for="item in props.categories"
                :key="item.id"
                class="text-primary text-xl text-left mt-3 list-inside"
                style="list-style-type: disclosure-closed; color: rgb(174, 174, 174)"
            >
                <span v-if="item.emoji" class="mr-2">{{ item.emoji }}</span>
                <ULink
                    v-if="item.isLink"
                    class="text-primary cursor-pointer underline max-sm:text-base"
                    :to="item.link"
                >
                    {{ item.title }}
                </ULink>
                <span v-if="!item.isLink">{{ item.title }}</span>
            </li>
        </ul>
    </div>
</template>
<script setup lang="ts">
import type { ListItem } from "../BaseList.vue";

interface Props {
    categories: ListItem[];
}

const props = defineProps<Props>();
</script>
