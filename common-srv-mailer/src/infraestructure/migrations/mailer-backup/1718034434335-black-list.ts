import { MigrationInterface, QueryRunner } from 'typeorm';

export class MailerBackup1718034434335 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('CREATE SCHEMA IF NOT EXISTS mailer_backup');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP SCHEMA IF EXISTS mailer_backup CASCADE');
  }
}
