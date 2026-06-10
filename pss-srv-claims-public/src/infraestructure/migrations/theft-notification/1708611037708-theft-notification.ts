import { MigrationInterface, QueryRunner } from 'typeorm';

export class TheftNotification1708611037708 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('CREATE SCHEMA IF NOT EXISTS theft_notification');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP SCHEMA IF EXISTS theft_notification CASCADE');
  }
}
