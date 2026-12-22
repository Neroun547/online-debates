import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { UserDomainInterface } from "src/db/user/interfaces/user.interfaces";
import { Request } from "express";
import { extractUserFromJwt } from "./utils/extract-user-from-jwt.util";

export interface UserRequest extends Request {
    user?: UserDomainInterface;
}

export interface AuthUserRequest extends Request {
    user: UserDomainInterface;
}

@Injectable()
export class AuthGuard implements CanActivate {
    constructor() {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        try {
            const request: UserRequest = context.switchToHttp().getRequest();

            const user = await extractUserFromJwt(request);

            if (!user) {
                throw new UnauthorizedException();
            }
            request.user = user;
        } catch {
            throw new UnauthorizedException();
        }
        return true;
    }
}
