import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Note } from "./note.entity";
import { NoteServiceDb } from "./note.service";

@Module({
    imports: [TypeOrmModule.forFeature([Note])],
    providers: [NoteServiceDb],
    exports: [NoteServiceDb],
})
export class NoteModuleDb {}
