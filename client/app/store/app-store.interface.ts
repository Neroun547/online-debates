export interface AppStoreInterface {
    isPageLoading: boolean;
    isSideNavHidden: boolean;
    isGoBackButtonVisible: boolean;
    goBackAction: (() => void) | undefined;
    isSessionPage: boolean;
}
