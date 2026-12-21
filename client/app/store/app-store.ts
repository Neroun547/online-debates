import type { AppStoreInterface } from "./app-store.interface";

export const useAppStore = defineStore("appStore", {
    state: (): AppStoreInterface => ({
        isPageLoading: true,
        isSideNavHidden: false,
        isGoBackButtonVisible: false,
        goBackAction: undefined,
    }),
    actions: {
        setIsLoading(value: boolean) {
            this.isPageLoading = value;
        },
        setIsSideNavHidden(value: boolean) {
            this.isSideNavHidden = value;
        },
        setIsGoBackButtonVisible(value: boolean) {
            this.isGoBackButtonVisible = value;
        },
        setGoBackAction(action: () => void) {
            this.goBackAction = action;
        },
    },
    getters: {
        getIsLoading: (state) => {
            return state.isPageLoading;
        },
    },
});
