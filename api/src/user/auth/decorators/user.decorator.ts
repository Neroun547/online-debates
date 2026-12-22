import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { UserDomainInterface } from "src/db/user/interfaces/user.interfaces";
import { AuthUserRequest } from "../auth.guard";

export const User = createParamDecorator<UserDomainInterface>(
    (data: unknown, ctx: ExecutionContext): UserDomainInterface | null => {
        const request: AuthUserRequest = ctx.switchToHttp().getRequest();

        if (!request || !request.user) {
            return null;
        }
        return {
            id: request.user.id,
            username: request.user.username,
            email: request.user.email,
            status: request.user.status,
            timezone: request.user.timezone,
            language: request.user.language,
            avatarFilename: request.user.avatarFilename,
            age: request.user.age,
            description: request.user.description,
            sex: request.user.sex,
        };
    },
);
