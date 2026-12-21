<template>
    <div class="mt-15">
        <h2 class="text-4xl max-md:text-2xl">
            {{ $t("myPosts.title") }}
        </h2>

        <div v-if="posts.length" class="mt-10 grid gap-4">
            <MyPost
                v-for="post in posts"
                :key="post.id"
                :post="post"
                @delete-post="openDeletePostModal"
                @edit-post="openEditPostPage"
            />
        </div>
        <p v-else-if="!isPostsLoading" class="mt-10 text-muted">
            {{ $t("myPosts.noPosts") }}
        </p>

        <LoadMoreButton
            v-if="isLoadMoreAvailable"
            :is-loading="isLoadMoreButtonLoading"
            class="m-auto block mt-15"
            @load-more="incrementPage"
        />

        <BaseDeleteModal
            v-model:is-open="isDeletePostModalOpen"
            :loading="isDeletePostLoading"
            :title="$t('myPosts.deletePostModal.title')"
            :description="$t('myPosts.deletePostModal.description')"
            :content="
                $t('myPosts.deletePostModal.content', {
                    subject: postToDelete?.subject.name,
                })
            "
            :confirm-button-text="$t('myPosts.deletePostModal.confirmButtonText')"
            @close="isDeletePostModalOpen = false"
            @confirm="confirmDeletePost"
        />
    </div>
</template>
<script setup lang="ts">
import { useAppStore } from "~/store/app-store";
import { usePostsStore } from "~/store/posts/posts.store";
import type { GetPostsResponseItemInterface } from "~/store/posts/interfaces/get-user-posts-response-item.interface";
import MyPost from "~/components/posts/MyPost.vue";
import LoadMoreButton from "~/components/LoadMoreButton.vue";
import BaseDeleteModal from "~/components/BaseDeleteModal.vue";

const postsStore = usePostsStore();
const appStore = useAppStore();
const posts = ref<GetPostsResponseItemInterface[]>([]);

const isLoadMoreAvailable = ref<boolean>(false);
const isLoadMoreButtonLoading = ref<boolean>(false);
const isPostsLoading = ref<boolean>(true);

const isDeletePostModalOpen = ref<boolean>(false);
const isDeletePostLoading = ref<boolean>(false);
const postToDelete = ref<GetPostsResponseItemInterface>();

const toast = useToast();
const { t } = useI18n();

const take = ref(20);
const page = ref(1);

function openEditPostPage(post: GetPostsResponseItemInterface) {
    navigateTo(`/user/posts/${post.id}`);
}

function openDeletePostModal(post: GetPostsResponseItemInterface) {
    postToDelete.value = post;
    isDeletePostModalOpen.value = true;
}

async function confirmDeletePost() {
    if (!postToDelete.value || isDeletePostLoading.value) {
        return;
    }

    isDeletePostLoading.value = true;

    try {
        const isDeleted = await deletePost(postToDelete.value);

        if (isDeleted) {
            isDeletePostModalOpen.value = false;
            postToDelete.value = undefined;
        }
    } finally {
        isDeletePostLoading.value = false;
    }
}

async function deletePost(post: GetPostsResponseItemInterface): Promise<boolean> {
    const isDeleted = await postsStore.deletePost(post.id);

    if (postsStore.isError) {
        toast.add({
            title: t("myPosts.deletePostError"),
            description: postsStore.errorMessage,
            progress: {
                color: "error",
            },
        });
        return false;
    }

    // On 401 useApiFetch redirects to /auth without an error: no toast then.
    if (!isDeleted) {
        return false;
    }

    posts.value = posts.value.filter((item) => item.id !== post.id);

    take.value = take.value - 1;

    toast.add({
        title: t("myPosts.deletedSuccessfully"),
        progress: {
            color: "success",
        },
    });
    return true;
}

async function getPosts() {
    const response = await postsStore.getUserPosts({ take: take.value, page: page.value });

    if (response) {
        posts.value.push(...response.data);
        isLoadMoreAvailable.value = response.isLoadMoreAvailable;
    }
}

function incrementPage() {
    page.value += 1;
}

watch(page, async () => {
    isLoadMoreButtonLoading.value = true;
    await getPosts();
    isLoadMoreButtonLoading.value = false;
});

onMounted(async () => {
    await getPosts();
    isPostsLoading.value = false;
    appStore.setIsLoading(false);
});
</script>
