import { MigrationInterface, QueryRunner } from "typeorm";

export class AddedRelationsToPostsComments1797984810903 implements MigrationInterface {
    name = "AddedRelationsToPostsComments1797984810903";

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `ALTER TABLE \`posts_comments\` ADD CONSTRAINT \`FK_8b2103a1e257c573a3c8396f28f\` FOREIGN KEY (\`postId\`) REFERENCES \`posts\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
        );
        await queryRunner.query(
            `ALTER TABLE \`posts_comments\` ADD CONSTRAINT \`FK_0ff6bcdc9ccab7667d74e821563\` FOREIGN KEY (\`userId\`) REFERENCES \`users\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `ALTER TABLE \`posts_comments\` DROP FOREIGN KEY \`FK_0ff6bcdc9ccab7667d74e821563\``,
        );
        await queryRunner.query(
            `ALTER TABLE \`posts_comments\` DROP FOREIGN KEY \`FK_8b2103a1e257c573a3c8396f28f\``,
        );
    }
}
