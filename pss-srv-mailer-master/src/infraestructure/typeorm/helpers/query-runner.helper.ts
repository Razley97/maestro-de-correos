import { QueryRunner } from 'typeorm';

export const startTransactionWithQueryRunner = async (
  queryRunner: QueryRunner,
): Promise<QueryRunner> => {
  await queryRunner.connect();
  await queryRunner.startTransaction();

  return queryRunner;
};
