import { Module } from "@nestjs/common";
import { NoteModuleDb } from "src/db/note/note.module";
import { NotesController } from "./notes.controller";
import { AdminNotesController } from "./admin-notes.controller";
import { NotesService } from "./service/notes.service";

@Module({
    imports: [NoteModuleDb],
    controllers: [NotesController, AdminNotesController],
    providers: [NotesService],
})
export class NotesModule {}
