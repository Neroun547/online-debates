import { Column, Entity, JoinColumn, PrimaryGeneratedColumn, ManyToOne } from "typeorm";
import { Post } from "../post.entity";
import { User } from "../../user/user.entity";

@Entity({ name: "posts_comments" })
export class PostComment {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    content: string;

    @Column()
    userId: number;

    @Column()
    postId: number;

    @ManyToOne(() => Post)
    @JoinColumn({ name: "postId" })
    post: Post;

    @ManyToOne(() => User)
    @JoinColumn({ name: "userId" })
    user: User;
}
