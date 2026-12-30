# Database migrations

`001_initial_schema.up.sql` is a reviewed starting schema for an empty MySQL 8.0.16+ database. It uses InnoDB, native JSON, enforced `CHECK` constraints, UUID strings (`CHAR(36)`), and `DECIMAL` values. The migration is intentionally manual and is **not executed by server startup**.

Before applying it, confirm the target database name and version, take a verified backup, and review the SQL. MySQL DDL can implicitly commit; do not assume the file can be rolled back atomically. `001_initial_schema.down.sql` drops every table from this initial schema and is destructive. Do not run it without explicit approval and a verified backup.

No sample or initial data is included. Add only reviewed project data through the application after creating the first admin. Aggregate weight validation (the sum of all active criteria equals `1.0000`) must happen in application logic within the same transaction as weight updates; a row-level `CHECK` cannot enforce that aggregate invariant.
