import { MigrationInterface, QueryRunner } from "typeorm";

export class AddedPostsUniqueIndexes1797896391615 implements MigrationInterface {
    name = "AddedPostsUniqueIndexes1797896391615";

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `CREATE UNIQUE INDEX \`IDX_b1ac475c3df2b1913003d83ef6\` ON \`posts_likes\` (\`userId\`, \`postId\`)`,
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX \`IDX_b1ac475c3df2b1913003d83ef6\` ON \`posts_likes\``);
    }
}
