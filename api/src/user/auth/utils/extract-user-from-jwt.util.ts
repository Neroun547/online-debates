import { UserRequest } from "../auth.guard";
import { Request } from "express";
import { UserDomainInterface } from "src/db/user/interfaces/user.interfaces";
import { verify } from "jsonwebtoken";

export async function extractUserFromJwt(
    request: UserRequest,
): Promise<UserDomainInterface | null> {
    try {
        const token = extractTokenFromRequest(request);

        if (!token) {
            return null;
        }
        const jwtSecret = String(process.env.USER_AUTH_JWT_SECRET);

        const user: UserDomainInterface = await new Promise((resolve, reject) => {
            verify(token, jwtSecret, (err, user) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(user as UserDomainInterface);
                }
            });
        });
        return {
            id: user.id,
            username: user.username,
            email: user.email,
            status: user.status,
            timezone: user.timezone,
            language: user.language,
            avatarFilename: user.avatarFilename,
            age: user.age,
            description: user.description,
            sex: user.sex,
        };
    } catch (error) {
        return null;
    }
}

function extractTokenFromRequest(request: Request): string | null {
    if (!request.headers.authorization) {
        return null;
    }
    return request.headers.authorization.replace("Bearer ", "");
}
