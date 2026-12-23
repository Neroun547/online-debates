import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { User } from "../user/user.entity";
import { Subject } from "../subjects/subject.entity";
import { Category } from "../category/category.entity";
import { Sessions } from "../sessions/sessions.entity";
import { PostLike } from "../posts-likes/post-like.entity";
import { PostComment } from "./comment/post-comment.entity";

@Entity({ name: "posts" })
export class Post {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: "text" })
    description!: string;

    @Column()
    userId!: number;

    @Column()
    subjectId!: number;

    @Column()
    categoryId!: number;

    @ManyToOne(() => User, { onDelete: "CASCADE", onUpdate: "CASCADE" })
    @JoinColumn({ name: "userId" })
    user!: User;

    @ManyToOne(() => Subject, (subject) => subject.posts, {
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
    })
    @JoinColumn({ name: "subjectId" })
    subject!: Subject;

    @ManyToOne(() => Category, { onDelete: "CASCADE", onUpdate: "CASCADE" })
    @JoinColumn({ name: "categoryId" })
    category!: Category;

    @OneToMany(() => Sessions, (session) => session.post)
    sessions?: Sessions[];

    @OneToMany(() => PostLike, (postLike) => postLike.post)
    postsLikes?: PostLike[];

    @OneToMany(() => PostComment, (postComment) => postComment.post)
    postsComments?: PostComment[];
}
