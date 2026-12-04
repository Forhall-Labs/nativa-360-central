#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/77eb4fd7dcd261193412b27457511f5b0654b11b8b86cba37c93772d959b417b/contract';
import endContract from '../../snapshots/77eb4fd7dcd261193412b27457511f5b0654b11b8b86cba37c93772d959b417b/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, fn, primaryKey } from '@prisma/orm-postgres/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'public',
        table: 'negocio',
        columns: [
          col('correo', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('descripcion', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('direccion', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('facebook_url', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('fecha_creacion', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
          col('fecha_modificacion', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
          col('horario', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('instagram_url', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('negocio_id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('nombre', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('telefono', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('whatsapp', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['negocio_id'])],
      }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'negocio' }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'negocio',
        policy: {
          naming: { kind: 'wire', prefix: 'negocio_lectura_publica', hash: '16dd15e0' },
          tableName: 'negocio',
          namespaceId: 'public',
          operation: 'select',
          roles: ['anon'],
          using: 'true',
          permissive: true,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
