import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateMailMasterSchema1718000000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create schema
    await queryRunner.query(`CREATE SCHEMA IF NOT EXISTS mail_master`);

    // Create recipient_types catalog
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS mail_master.recipient_types (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        name VARCHAR(100) NOT NULL UNIQUE,
        description VARCHAR(255),
        is_active BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
      )
    `);

    // Create notification_types catalog
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS mail_master.notification_types (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        name VARCHAR(200) NOT NULL UNIQUE,
        description VARCHAR(255),
        is_active BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
      )
    `);

    // Create mail_recipients main table
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS mail_master.mail_recipients (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        full_name VARCHAR(200) NOT NULL,
        email VARCHAR(255) NOT NULL,
        phone_number VARCHAR(20),
        is_active BOOLEAN NOT NULL DEFAULT true,
        is_deleted BOOLEAN NOT NULL DEFAULT false,
        recipient_type_id UUID NOT NULL REFERENCES mail_master.recipient_types(id),
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
      )
    `);

    // Create M2M join table
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS mail_master.mail_recipient_notification_types (
        mail_recipient_id UUID NOT NULL REFERENCES mail_master.mail_recipients(id) ON DELETE CASCADE,
        notification_type_id UUID NOT NULL REFERENCES mail_master.notification_types(id) ON DELETE CASCADE,
        PRIMARY KEY (mail_recipient_id, notification_type_id)
      )
    `);

    // Indexes
    await queryRunner.query(`
      CREATE INDEX idx_mail_recipients_email ON mail_master.mail_recipients(email)
    `);
    await queryRunner.query(`
      CREATE INDEX idx_mail_recipients_is_deleted ON mail_master.mail_recipients(is_deleted)
    `);
    await queryRunner.query(`
      CREATE INDEX idx_mail_recipients_recipient_type ON mail_master.mail_recipients(recipient_type_id)
    `);
    await queryRunner.query(`
      CREATE INDEX idx_mail_recipients_active_not_deleted ON mail_master.mail_recipients(is_active, is_deleted)
    `);

    // Seed recipient_types
    await queryRunner.query(`
      INSERT INTO mail_master.recipient_types (name, description) VALUES
        ('Abogado', 'Abogado asignado al caso'),
        ('Liquidador', 'Liquidador de siniestros'),
        ('Cia. Seguros', 'Compania de seguros'),
        ('Corredor', 'Corredor de seguros'),
        ('Analista', 'Analista de siniestros'),
        ('Administrador', 'Administrador del sistema')
      ON CONFLICT (name) DO NOTHING
    `);

    // Seed notification_types
    await queryRunner.query(`
      INSERT INTO mail_master.notification_types (name, description) VALUES
        ('Correo declaracion siniestro', 'Notificacion de nueva declaracion de siniestro'),
        ('Correo notificacion de robo', 'Notificacion de robo de vehiculo'),
        ('Correo de generacion de reclamo', 'Notificacion de generacion de reclamo'),
        ('Correo preventivo 1 (A. Siniestro)', 'Primer correo preventivo de analisis de siniestro'),
        ('Correo preventivo 2 (A. Siniestro)', 'Segundo correo preventivo de analisis de siniestro'),
        ('Correo 3 (A. Siniestro)', 'Tercer correo de analisis de siniestro'),
        ('Correo 4 (A. Siniestro)', 'Cuarto correo de analisis de siniestro'),
        ('Correo cierre del reclamo', 'Notificacion de cierre del reclamo')
      ON CONFLICT (name) DO NOTHING
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS mail_master.mail_recipient_notification_types`);
    await queryRunner.query(`DROP TABLE IF EXISTS mail_master.mail_recipients`);
    await queryRunner.query(`DROP TABLE IF EXISTS mail_master.notification_types`);
    await queryRunner.query(`DROP TABLE IF EXISTS mail_master.recipient_types`);
    await queryRunner.query(`DROP SCHEMA IF EXISTS mail_master`);
  }
}
