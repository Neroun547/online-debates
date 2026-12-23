<template>
    <div>
        <div v-for="item in posts" :key="item.postId" class="mt-5">
            <PostCard :item="item" @like-switch="(postId: number) => likeSwitch(postId)" />
        </div>
        <UPagination
            v-if="total > take"
            v-model:page="page"
            :total="total"
            :items-per-page="take"
            :disabled="isPostsLoading"
            class="mt-10 flex justify-center"
        />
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
const total = ref(0);
const isPostsLoading = ref(false);

// Id of the last request: the answer of an older request is ignored.
let lastRequestId = 0;

async function getPosts() {
    const requestId = ++lastRequestId;
    isPostsLoading.value = true;

    try {
        const response = await postsStore.getPosts({ page: page.value, take: take });

        if (requestId !== lastRequestId) {
            return;
        }
        if (response && response.items) {
            posts.value = response.items;
            total.value = response.total;
        }
    } finally {
        if (requestId === lastRequestId) {
            isPostsLoading.value = false;
        }
    }
}

watch(page, async () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    await getPosts();
});

function likeSwitch(postId: number) {
    posts.value = posts.value.map((item) => {
        if (item.postId === postId) {
            const isUserLiked = typeof item.isUserLiked === "boolean" ? !item.isUserLiked : true;
            return {
                ...item,
                likesCount: isUserLiked ? item.likesCount + 1 : item.likesCount - 1,
                isUserLiked: isUserLiked,
            };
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
