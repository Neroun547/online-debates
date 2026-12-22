import { MigrationInterface, QueryRunner } from "typeorm";

export class AddedPostsLikes1797894149721 implements MigrationInterface {
    name = "AddedPostsLikes1797894149721";

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `CREATE TABLE \`posts_likes\` (\`id\` int NOT NULL AUTO_INCREMENT, \`userId\` int NOT NULL, \`postId\` int NOT NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
        );
        await queryRunner.query(
            `ALTER TABLE \`posts_likes\` ADD CONSTRAINT \`FK_52124241376befa05bb3b974009\` FOREIGN KEY (\`postId\`) REFERENCES \`posts\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
        );
        await queryRunner.query(
            `ALTER TABLE \`posts_likes\` ADD CONSTRAINT \`FK_68782d7b004ae8d49108fb543e8\` FOREIGN KEY (\`userId\`) REFERENCES \`users\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `ALTER TABLE \`posts_likes\` DROP FOREIGN KEY \`FK_68782d7b004ae8d49108fb543e8\``,
        );
        await queryRunner.query(
            `ALTER TABLE \`posts_likes\` DROP FOREIGN KEY \`FK_52124241376befa05bb3b974009\``,
        );
        await queryRunner.query(`DROP TABLE \`posts_likes\``);
    }
}
