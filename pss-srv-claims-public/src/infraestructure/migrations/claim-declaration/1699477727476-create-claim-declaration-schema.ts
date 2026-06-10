import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateClaimDeclarationSchema1699477727476
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('CREATE SCHEMA IF NOT EXISTS claim_declaration');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP SCHEMA IF EXISTS claim_declaration CASCADE');
  }
}
