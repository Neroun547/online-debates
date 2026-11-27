import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { AdminDomainInterface } from "src/db/admin/interfaces/admin.interfaces";
import { AuthAdminRequest } from "../admin-auth.guard";
import { UnauthorizedException } from "@nestjs/common";

export const Admin = createParamDecorator(
    (data: unknown, ctx: ExecutionContext): AdminDomainInterface => {
        const request: AuthAdminRequest = ctx.switchToHttp().getRequest();

        if (!request.user) {
            throw new UnauthorizedException();
        }
        return {
            id: request.user.id,
            email: request.user.email,
        };
    },
);
