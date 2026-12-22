import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Post } from "../posts/post.entity";
import { User } from "../user/user.entity";
import { Unique } from "typeorm";

@Unique(["userId", "postId"])
@Entity({ name: "posts_likes" })
export class PostLike {
    @PrimaryGeneratedColumn()
    id: number;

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
