import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseIntPipe,
    Post,
    Query,
    UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "src/user/auth/auth.guard";
import { User } from "src/user/auth/decorators/user.decorator";
import type { UserDomainInterface } from "src/db/user/interfaces/user.interfaces";
import { NoteDomainInterface } from "src/db/note/interfaces/note.interfaces";
import { NotesService } from "./service/notes.service";
import { SaveNoteDto } from "./dto/save-note.dto";
import { GetNotesDto } from "./dto/get-notes.dto";
import { GetNotesResponseDto } from "./dto/get-notes-response.dto";

// Only parses input and delegates to NotesService. The current user always
// comes from @User(), never from body/query/params.
@UseGuards(AuthGuard)
@Controller("notes")
export class NotesController {
    constructor(private notesService: NotesService) {}

    @Post()
    async create(
        @User() user: UserDomainInterface,
        @Body() body: SaveNoteDto,
    ): Promise<NoteDomainInterface> {
        return await this.notesService.create(user.id, body);
    }

    @Get()
    async getList(
        @User() user: UserDomainInterface,
        @Query() query: GetNotesDto,
    ): Promise<GetNotesResponseDto> {
        return await this.notesService.getList(user.id, query.page, query.limit);
    }

    @Get(":id")
    async getById(
        @User() user: UserDomainInterface,
        @Param("id", new ParseIntPipe()) id: number,
    ): Promise<NoteDomainInterface> {
        return await this.notesService.getById(user.id, id);
    }

    @Delete(":id")
    async delete(
        @User() user: UserDomainInterface,
        @Param("id", new ParseIntPipe()) id: number,
    ): Promise<void> {
        await this.notesService.delete(user.id, id);
    }
}
