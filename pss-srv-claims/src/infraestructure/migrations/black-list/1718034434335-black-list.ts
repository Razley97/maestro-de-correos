import { MigrationInterface, QueryRunner } from 'typeorm';

export class BlackList1718034434335 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('CREATE SCHEMA IF NOT EXISTS black_list');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP SCHEMA IF EXISTS black_list CASCADE');
  }
}
