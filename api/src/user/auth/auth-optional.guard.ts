import { CanActivate, Injectable } from "@nestjs/common";
import { ExecutionContext } from "@nestjs/common";
import { UserRequest } from "./auth.guard";
import { extractUserFromJwt } from "./utils/extract-user-from-jwt.util";

@Injectable()
export class AuthOptionalGuard implements CanActivate {
    constructor() {}
    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request: UserRequest = context.switchToHttp().getRequest();
        const user = await extractUserFromJwt(request);

        if (!user) {
            return true;
        }
        request.user = user;

        return true;
    }
}
