<template>
    <div>
        <div v-for="item in posts" :key="item.id" class="mt-5">
            <PostCard :item="item" />
        </div>
    </div>
</template>
<script setup lang="ts">
import { useAppStore } from "~/store/app-store";
import type { GetPostsResponseItem } from "~/store/posts/interfaces/get-posts-response.interface";
import { usePostsStore } from "~/store/posts/posts.store";
import PostCard from "./PostCard.vue";

const appStore = useAppStore();
const postsStore = usePostsStore();
const posts = ref<GetPostsResponseItem[]>([]);

const page = ref(1);
const take = 20;

async function getPosts() {
    const response = await postsStore.getPosts({ page: page.value, take: take });

    if (response && response.items) {
        posts.value = response.items;
    }
}

onMounted(async () => {
    appStore.setIsLoading(true);
    await getPosts();
    appStore.setIsLoading(false);
});
</script>
