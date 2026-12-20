export interface GetUserInfoResponseInterface {
    username: string;
    email: string;
    timezone: string;
    age: number;
    sex: "male" | "female";
    description?: string;
}
