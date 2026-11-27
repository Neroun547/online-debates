import {
    OnGatewayConnection,
    OnGatewayDisconnect,
    WebSocketGateway,
    WebSocketServer,
    WsException,
} from "@nestjs/websockets";
import { UserServiceDb } from "src/db/user/user.service";
import { Socket } from "socket.io";
import { UserStatus } from "src/db/user/user.entity";
import { JwtService } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import * as dotenv from "dotenv";
import { UserDomainInterface } from "src/db/user/interfaces/user.interfaces";

dotenv.config();

interface UserJwtPayload {
    id: number;
    email: string;
    username: string;
    timezone: string;
}

interface SocketWithData extends Socket {
    data: {
        user: UserJwtPayload | null;
    };
}

@WebSocketGateway({
    namespace: "/user",
    cors: {
        origin: process.env.CLIENT_CORS_ORIGIN ?? "http://localhost:3103",
    },
})
export class UserStateWebsocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer()
    private server;

    constructor(
        private userService: UserServiceDb,
        private jwtService: JwtService,
        private configService: ConfigService,
    ) {}

    async handleConnection(client: SocketWithData) {
        if (!client.handshake || !client.handshake.auth || !client.handshake.auth.token) {
            throw new WsException("Auth error");
        }
        try {
            const user = await this.extractUserFromToken(client.handshake.auth.token);

            client.data.user = user;
        } catch {
            throw new WsException("Auth error");
        }
    }
    async handleDisconnect(client: SocketWithData) {
        const user = this.extractUserFromClient(client);

        if (user) {
            await this.userService.updateById(user.id, {
                status: UserStatus.OFFLINE,
            });
        }
    }
    private extractUserFromClient(client: SocketWithData): UserJwtPayload | null {
        return client.data && client.data.user ? client.data.user : null;
    }
    private async extractUserFromToken(token: string | undefined): Promise<UserJwtPayload | null> {
        if (!token) {
            return null;
        }
        const jwtSecret = this.configService.getOrThrow("USER_AUTH_JWT_SECRET");
        const user: UserDomainInterface = await this.jwtService.verifyAsync(token, {
            secret: jwtSecret,
        });

        return {
            id: user.id,
            email: user.email,
            username: user.username,
            timezone: user.timezone,
        };
    }
}
