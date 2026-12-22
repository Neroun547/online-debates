<template>
    <div>
        <div v-for="item in posts" :key="item.postId" class="mt-5">
            <PostCard :item="item" @like-switch="(postId: number) => likeSwitch(postId)" />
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

function likeSwitch(postId: number) {
    posts.value = posts.value.map(item => {
        if(item.postId === postId) {
            const isUserLiked = typeof item.isUserLiked === "boolean" ? !item.isUserLiked : true;
            return {
                ...item,
                likesCount: isUserLiked ? item.likesCount + 1 : item.likesCount - 1,
                isUserLiked: isUserLiked
            }
        }
        return item;
    });
}

onMounted(async () => {
    appStore.setIsLoading(true);
    await getPosts();
    appStore.setIsLoading(false);
});
</script>
