<template>
    <div>
    
    </div>
</template>
<script setup lang="ts">
    import { useAppStore } from '~/store/app-store';
    const appStore = useAppStore();

    onMounted(() => {
        appStore.setIsLoading(false);
    });
</script>
