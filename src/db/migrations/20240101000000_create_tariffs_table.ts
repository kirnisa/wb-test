import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  return knex.schema.createTable('tariffs', (table) => {
    table.increments('id').primary();
    table.date('date').notNullable().index();
    table.string('warehouse_name').notNullable();
    table.decimal('box_delivery_and_storage_expr', 10, 2);
    table.decimal('box_delivery_base', 10, 2);
    table.decimal('box_delivery_liter', 10, 2);
    table.decimal('box_storage_base', 10, 2);
    table.decimal('box_storage_liter', 10, 2);
    table.decimal('coefficient', 10, 2);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    
    // Уникальность для пары дата + склад
    table.unique(['date', 'warehouse_name']);
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.dropTable('tariffs');
}