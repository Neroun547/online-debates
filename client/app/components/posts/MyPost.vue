<template>
    <article class="rounded-xl border border-default bg-default p-5 shadow-sm">
        <div class="flex items-start justify-between gap-4">
            <div class="flex min-w-0 items-start gap-3">
                <span
                    class="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary max-md:size-9"
                >
                    <UIcon name="i-lucide-file-text" class="size-5" />
                </span>
                <div class="flex flex-col">
                    <div>
                        {{ $t("common.category") }}:
                        <span v-if="props.post.categoryEmoji">{{ props.post.categoryEmoji }}</span>
                        {{ props.post.categoryName }}
                    </div>
                    <div>{{ $t("common.subject") }}: {{ props.post.subjectName }}</div>
                    <p
                        v-if="props.post.postDescription"
                        class="min-w-0 whitespace-pre-line break-words text-sm text-highlighted max-sm:text-xs mt-5"
                    >
                        {{ props.post.postDescription }}
                    </p>
                    <p v-else class="text-sm italic text-muted max-sm:text-xs">
                        {{ $t("myPosts.noDescription") }}
                    </p>
                </div>
            </div>

            <div class="flex shrink-0 gap-2">
                <UTooltip :text="$t('myPosts.edit')">
                    <ULink :to="'/user/posts/' + props.post.postId">
                        <UButton
                            icon="i-lucide-pencil"
                            color="neutral"
                            variant="soft"
                            size="sm"
                            class="cursor-pointer"
                            :aria-label="$t('myPosts.edit')"
                        />
                    </ULink>
                </UTooltip>
                <UTooltip :text="$t('myPosts.delete')">
                    <UButton
                        icon="i-lucide-trash-2"
                        color="error"
                        variant="soft"
                        size="sm"
                        class="cursor-pointer"
                        :aria-label="$t('myPosts.delete')"
                        @click="emit('delete-post', props.post)"
                    />
                </UTooltip>
            </div>
        </div>
    </article>
</template>

<script setup lang="ts">
import type { GetPostsResponseItem } from "~/store/posts/interfaces/get-posts-response.interface";

interface Props {
    post: GetPostsResponseItem;
}

const props = defineProps<Props>();

const emit = defineEmits<{
    "delete-post": [post: GetPostsResponseItem];
}>();
</script>
