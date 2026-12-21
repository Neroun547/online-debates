import { useApiFetch } from "~/libs/useApiFetch";
import type { BaseStoreInterface } from "../base-store.interface";
import type { CreatePostRequestInterface } from "./interfaces/create-post-request.interface";
import type { GetUserPostsRequestInterface } from "./interfaces/get-user-posts-request.interface";
import type { GetUserPostsResponseItemInterface } from "./interfaces/get-user-posts-response-item.interface";
import type { GetUserPostResponseInterface } from "./interfaces/get-user-post-response.interface";
import type { UpdatePostRequestInterface } from "./interfaces/update-post-request.interface";
import type { GetPostsRequestInterface } from "./interfaces/get-posts-request.interface";
import type { GetPostsResponseInterface } from "./interfaces/get-posts-response.interface";

export const usePostsStore = defineStore("posts", {
    state: (): BaseStoreInterface => ({
        errorMessage: undefined,
        isError: false,
    }),
    actions: {
        // true when the post is created. On 401 useApiFetch redirects and returns
        // undefined without an error, so the response status is checked explicitly.
        async createPost(data: CreatePostRequestInterface): Promise<boolean> {
            let isCreated = false;

            try {
                this.clearError();

                await useApiFetch("/user/posts", {
                    method: "POST",
                    body: data,
                    onResponse({ response }) {
                        isCreated = response.ok;
                    },
                });
            } catch (error: any) {
                this.setError(error.response?._data?.message);
            }
            return isCreated && !this.isError;
        },
        async getUserPosts(
            filters: GetUserPostsRequestInterface,
        ): Promise<
            | { data: Array<GetUserPostsResponseItemInterface>; isLoadMoreAvailable: boolean }
            | undefined
        > {
            try {
                this.clearError();

                return await useApiFetch<{
                    data: Array<GetUserPostsResponseItemInterface>;
                    isLoadMoreAvailable: boolean;
                }>(`/user/posts?page=${filters.page}&take=${filters.take}`, { method: "GET" });
            } catch (error: any) {
                this.setError(error.response?._data?.message);
            }
        },
        async getPosts(
            filters: GetPostsRequestInterface,
        ): Promise<GetPostsResponseInterface | undefined> {
            try {
                this.clearError();

                return await useApiFetch<GetPostsResponseInterface>(
                    `/posts?page=${filters.page}&take=${filters.take}`,
                );
            } catch (error: any) {
                this.setError(error.response?._data?.message);
            }
        },
        // isNotFound is true when the API answers 404. On 401 post is undefined without an error.
        async getUserPost(
            id: number,
        ): Promise<{ post?: GetUserPostResponseInterface; isNotFound: boolean }> {
            try {
                this.clearError();

                const post = await useApiFetch<GetUserPostResponseInterface>(`/user/posts/${id}`, {
                    method: "GET",
                });

                return { post, isNotFound: false };
            } catch (error: any) {
                this.setError(error.response?._data?.message);

                return { isNotFound: error.response?.status === 404 };
            }
        },
        // true when the post is updated (see createPost about 401).
        async updatePost(id: number, data: UpdatePostRequestInterface): Promise<boolean> {
            let isUpdated = false;

            try {
                this.clearError();

                await useApiFetch(`/user/posts/${id}`, {
                    method: "PUT",
                    body: data,
                    onResponse({ response }) {
                        isUpdated = response.ok;
                    },
                });
            } catch (error: any) {
                this.setError(error.response?._data?.message);
            }
            return isUpdated && !this.isError;
        },
        // true when the post is deleted (see createPost about 401).
        async deletePost(id: number): Promise<boolean> {
            let isDeleted = false;

            try {
                this.clearError();

                await useApiFetch("/user/posts/" + id, {
                    method: "DELETE",
                    onResponse({ response }) {
                        isDeleted = response.ok;
                    },
                });
            } catch (error: any) {
                this.setError(error.response?._data?.message);
            }
            return isDeleted && !this.isError;
        },
        clearError() {
            this.isError = false;
            this.errorMessage = undefined;
        },
        setError(error: any) {
            this.isError = true;
            this.errorMessage = getErrorMessage(error);
        },
    },
});
