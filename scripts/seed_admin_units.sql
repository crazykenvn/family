-- Sample seed data for admin_units + admin_unit_merges.
-- Replace with full dataset for production.

USE `family_tree`;

SET @province_old = UUID();
SET @province_new = UUID();
SET @province_group = UUID();

SET @commune_old = UUID();
SET @commune_new = UUID();
SET @commune_group = UUID();

INSERT INTO `admin_units` (`id`, `code`, `name`, `type`, `status`, `valid_from`, `valid_to`)
VALUES
  (@province_old, 'P-OLD-01', 'Tinh Cu A', 'province', 'inactive', '1990-01-01', '2023-12-31'),
  (@province_new, 'P-NEW-01', 'Tinh Moi A', 'province', 'active', '2024-01-01', NULL),
  (@province_group, 'PG-01', 'Cum Tinh A', 'province_group', 'active', '2024-01-01', NULL);

INSERT INTO `admin_units` (`id`, `code`, `name`, `type`, `parent_id`, `status`, `valid_from`, `valid_to`)
VALUES
  (@commune_old, 'C-OLD-01', 'Xa Cu A', 'commune', @province_old, 'inactive', '1990-01-01', '2023-12-31'),
  (@commune_new, 'C-NEW-01', 'Xa Moi A', 'commune', @province_new, 'active', '2024-01-01', NULL),
  (@commune_group, 'CG-01', 'Cum Xa A', 'commune_group', @province_new, 'active', '2024-01-01', NULL);

INSERT INTO `admin_unit_merges` (`id`, `from_unit_id`, `to_unit_id`, `relation_type`, `effective_date`)
VALUES
  (UUID(), @province_old, @province_new, 'merged_into', '2024-01-01'),
  (UUID(), @commune_old, @commune_new, 'merged_into', '2024-01-01');
