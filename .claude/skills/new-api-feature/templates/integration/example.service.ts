import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

// Wrapper around one external service (API, SDK). Contains no business rules:
// feature services decide what to do, this service only knows how to talk to
// the external system. Config and secrets come from ConfigService (.env).
@Injectable()
export class ExampleService {
    constructor(private configService: ConfigService) {}

    async sendSomething(params: { to: string; payload: string }): Promise<void> {
        const apiUrl = this.configService.getOrThrow<string>("EXAMPLE_API_URL");
        const apiToken = this.configService.getOrThrow<string>("EXAMPLE_API_TOKEN");

        const response = await fetch(`${apiUrl}/messages`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${apiToken}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify(params),
        });

        if (!response.ok) {
            throw new Error(`Example API error: ${response.status}`);
        }
    }
}
