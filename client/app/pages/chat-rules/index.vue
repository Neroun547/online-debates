<template>
    <div class="mx-auto mt-15 max-w-4xl pb-15">
        <h1 class="font-bold text-4xl max-md:text-2xl">
            {{ $t("chatRules.title") }}
        </h1>

        <p class="mt-6 text-lg leading-8">
            {{ $t("chatRules.introduction") }}
        </p>

        <ol class="mt-8 list-decimal space-y-5 pl-6 leading-7">
            <li v-for="rule in rules" :key="rule">
                <span class="font-semibold">
                    {{ $t(`chatRules.rules.${rule}.title`) }}
                </span>
                {{ $t(`chatRules.rules.${rule}.description`) }}
            </li>
        </ol>

        <p class="mt-8 leading-7">
            <span class="font-semibold">{{ $t("chatRules.moderation.title") }}</span>
            {{ $t("chatRules.moderation.description") }}
        </p>

        <p class="mt-8 text-lg font-semibold leading-8">
            {{ $t("chatRules.mainRule") }}
        </p>
    </div>
</template>

<script setup>
import { useAppStore } from "~/store/app-store";

const appStore = useAppStore();
const rules = [
    "respectOthers",
    "respectBoundaries",
    "protectPrivacy",
    "beHonest",
    "noSpam",
    "noHarmfulContent",
    "followTopic",
    "reportViolations",
];

onMounted(() => {
    appStore.setIsLoading(false);
});
</script>
