import { MigrationInterface, QueryRunner } from "typeorm";

export class AddedPostsAndRemovedPermanentSessions1797781173183 implements MigrationInterface {
    name = "AddedPostsAndRemovedPermanentSessions1797781173183";

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `CREATE TABLE \`posts\` (\`id\` int NOT NULL AUTO_INCREMENT, \`description\` text NOT NULL, \`userId\` int NOT NULL, \`subjectId\` int NOT NULL, \`categoryId\` int NOT NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
        );
        await queryRunner.query(
            `ALTER TABLE \`posts\` ADD CONSTRAINT \`FK_ae05faaa55c866130abef6e1fee\` FOREIGN KEY (\`userId\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE`,
        );
        await queryRunner.query(
            `ALTER TABLE \`posts\` ADD CONSTRAINT \`FK_ed0522d07f20ebe745e888cfffb\` FOREIGN KEY (\`subjectId\`) REFERENCES \`subjects\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE`,
        );
        await queryRunner.query(
            `ALTER TABLE \`posts\` ADD CONSTRAINT \`FK_168bf21b341e2ae340748e2541d\` FOREIGN KEY (\`categoryId\`) REFERENCES \`categories\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE`,
        );

        await queryRunner.query(`ALTER TABLE \`slots_templates\` ADD \`postId\` int NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`slots\` ADD \`postId\` int NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`sessions\` ADD \`postId\` int NOT NULL`);

        await queryRunner.query(
            `ALTER TABLE \`sessions\` DROP FOREIGN KEY \`FK_36e3e89b665d2b8f0b13e0eba9b\``,
        );
        await queryRunner.query(
            `ALTER TABLE \`sessions\` CHANGE \`slotId\` \`slotId\` int NOT NULL`,
        );
        await queryRunner.query(
            `ALTER TABLE \`sessions\` ADD CONSTRAINT \`FK_36e3e89b665d2b8f0b13e0eba9b\` FOREIGN KEY (\`slotId\`) REFERENCES \`slots\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE`,
        );

        await queryRunner.query(
            `ALTER TABLE \`slots_templates\` ADD CONSTRAINT \`FK_0d77e00f96caf79e0e323ee2269\` FOREIGN KEY (\`postId\`) REFERENCES \`posts\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE`,
        );
        await queryRunner.query(
            `ALTER TABLE \`slots\` ADD CONSTRAINT \`FK_d27b878e5b12bd93cf4ecc2da7e\` FOREIGN KEY (\`postId\`) REFERENCES \`posts\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE`,
        );
        await queryRunner.query(
            `ALTER TABLE \`sessions\` ADD CONSTRAINT \`FK_9d4823079f1ccf7ea0edbc8db1c\` FOREIGN KEY (\`postId\`) REFERENCES \`posts\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE`,
        );

        await queryRunner.query(
            `ALTER TABLE \`users\` DROP COLUMN \`isAvailableForPermanentSessions\``,
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `ALTER TABLE \`users\` ADD \`isAvailableForPermanentSessions\` tinyint NOT NULL DEFAULT 1`,
        );

        await queryRunner.query(
            `ALTER TABLE \`sessions\` DROP FOREIGN KEY \`FK_9d4823079f1ccf7ea0edbc8db1c\``,
        );
        await queryRunner.query(
            `ALTER TABLE \`slots\` DROP FOREIGN KEY \`FK_d27b878e5b12bd93cf4ecc2da7e\``,
        );
        await queryRunner.query(
            `ALTER TABLE \`slots_templates\` DROP FOREIGN KEY \`FK_0d77e00f96caf79e0e323ee2269\``,
        );

        await queryRunner.query(
            `ALTER TABLE \`sessions\` DROP FOREIGN KEY \`FK_36e3e89b665d2b8f0b13e0eba9b\``,
        );
        await queryRunner.query(`ALTER TABLE \`sessions\` CHANGE \`slotId\` \`slotId\` int NULL`);
        await queryRunner.query(
            `ALTER TABLE \`sessions\` ADD CONSTRAINT \`FK_36e3e89b665d2b8f0b13e0eba9b\` FOREIGN KEY (\`slotId\`) REFERENCES \`slots\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE`,
        );

        await queryRunner.query(`ALTER TABLE \`sessions\` DROP COLUMN \`postId\``);
        await queryRunner.query(`ALTER TABLE \`slots\` DROP COLUMN \`postId\``);
        await queryRunner.query(`ALTER TABLE \`slots_templates\` DROP COLUMN \`postId\``);

        await queryRunner.query(
            `ALTER TABLE \`posts\` DROP FOREIGN KEY \`FK_168bf21b341e2ae340748e2541d\``,
        );
        await queryRunner.query(
            `ALTER TABLE \`posts\` DROP FOREIGN KEY \`FK_ed0522d07f20ebe745e888cfffb\``,
        );
        await queryRunner.query(
            `ALTER TABLE \`posts\` DROP FOREIGN KEY \`FK_ae05faaa55c866130abef6e1fee\``,
        );
        await queryRunner.query(`DROP TABLE \`posts\``);
    }
}
