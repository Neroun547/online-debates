import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { AdminDomainInterface } from "src/db/admin/interfaces/admin.interfaces";
import { Request } from "express";

interface AdminRequest extends Request {
    user?: AdminDomainInterface;
}

export interface AuthAdminRequest extends Request {
    user: AdminDomainInterface;
}

@Injectable()
export class AdminAuthGuard implements CanActivate {
    constructor(
        private jwtService: JwtService,
        private configService: ConfigService,
    ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        try {
            const request: AdminRequest = await context.switchToHttp().getRequest();
            const token = this.extractTokenFromRequest(request);

            const user = await this.jwtService.verifyAsync(token, {
                secret: this.configService.getOrThrow("ADMIN_AUTH_JWT_SECRET"),
            });

            request.user = user;

            return true;
        } catch {
            throw new UnauthorizedException();
        }
    }
    private extractTokenFromRequest(request: Request): string {
        if (!request.headers.authorization) {
            return "";
        }
        return request.headers.authorization.replace("Bearer ", "");
    }
}
