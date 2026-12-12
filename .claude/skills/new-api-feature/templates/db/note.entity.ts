import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity({ name: "notes" })
export class Note {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: "int" })
    userId!: number;

    @Column({ type: "varchar", length: 300 })
    title!: string;

    @Column({ type: "text", nullable: true })
    text!: string | null;

    @Column({ type: "datetime" })
    createdAt!: Date | string;
}
