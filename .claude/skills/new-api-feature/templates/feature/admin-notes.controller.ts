import { Controller, Get, Query, UseGuards } from "@nestjs/common";
import { AdminAuthGuard } from "src/admin/auth/admin-auth.guard";
import { NotesService } from "./service/notes.service";
import { GetNotesDto } from "./dto/get-notes.dto";

// Admin endpoints live in a separate controller under "admin/<feature>".
@UseGuards(AdminAuthGuard)
@Controller("admin/notes")
export class AdminNotesController {
    constructor(private notesService: NotesService) {}

    @Get()
    async getList(@Query() query: GetNotesDto) {
        return await this.notesService.getListForAdmin(query.page, query.limit);
    }
}
