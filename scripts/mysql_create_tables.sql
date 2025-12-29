-- MySQL 8+ schema for Family Tree (new architecture)
-- Notes:
-- - UUID columns are stored as CHAR(36). The application (Sequelize) will generate UUIDs by default.
-- - All tables use InnoDB + utf8mb4.

CREATE DATABASE IF NOT EXISTS `family_tree`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `family_tree`;

-- 1) users
CREATE TABLE IF NOT EXISTS `users` (
  `id` CHAR(36) NOT NULL,
  `username` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `full_name` VARCHAR(255) NOT NULL,
  `avatar_url` VARCHAR(255) NULL,
  `email_verified_at` TIMESTAMP NULL DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_users_username` (`username`),
  UNIQUE KEY `uk_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 0) admin_units + merges (for locations, old + new)
CREATE TABLE IF NOT EXISTS `admin_units` (
  `id` CHAR(36) NOT NULL,
  `code` VARCHAR(50) NULL,
  `name` VARCHAR(255) NOT NULL,
  `type` ENUM('province','district','commune','province_group','commune_group') NOT NULL,
  `parent_id` CHAR(36) NULL,
  `valid_from` DATE NULL,
  `valid_to` DATE NULL,
  `status` ENUM('active','inactive') NOT NULL DEFAULT 'active',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_admin_units_type` (`type`),
  KEY `idx_admin_units_parent_id` (`parent_id`),
  KEY `idx_admin_units_code` (`code`),
  CONSTRAINT `fk_admin_units_parent_id`
    FOREIGN KEY (`parent_id`) REFERENCES `admin_units` (`id`)
    ON DELETE SET NULL
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `admin_unit_merges` (
  `id` CHAR(36) NOT NULL,
  `from_unit_id` CHAR(36) NOT NULL,
  `to_unit_id` CHAR(36) NOT NULL,
  `relation_type` ENUM('merged_into','renamed_to') NOT NULL DEFAULT 'merged_into',
  `effective_date` DATE NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_admin_unit_merges_from` (`from_unit_id`),
  KEY `idx_admin_unit_merges_to` (`to_unit_id`),
  CONSTRAINT `fk_admin_unit_merges_from`
    FOREIGN KEY (`from_unit_id`) REFERENCES `admin_units` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT `fk_admin_unit_merges_to`
    FOREIGN KEY (`to_unit_id`) REFERENCES `admin_units` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2) families
CREATE TABLE IF NOT EXISTS `families` (
  `id` CHAR(36) NOT NULL,
  `user_id` CHAR(36) NOT NULL,
  `family_name` VARCHAR(255) NOT NULL,
  `address` VARCHAR(255) NULL,
  `province_id` CHAR(36) NULL,
  `commune_id` CHAR(36) NULL,
  `legacy_province_id` CHAR(36) NULL,
  `legacy_district_id` CHAR(36) NULL,
  `legacy_commune_id` CHAR(36) NULL,
  `is_public` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_families_user_id` (`user_id`),
  KEY `idx_families_province_public` (`province_id`, `is_public`),
  KEY `idx_families_commune_public` (`commune_id`, `is_public`),
  KEY `idx_families_legacy_province_id` (`legacy_province_id`),
  KEY `idx_families_legacy_district_id` (`legacy_district_id`),
  KEY `idx_families_legacy_commune_id` (`legacy_commune_id`),
  CONSTRAINT `fk_families_user_id`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT `fk_families_province_id`
    FOREIGN KEY (`province_id`) REFERENCES `admin_units` (`id`)
    ON DELETE SET NULL
    ON UPDATE CASCADE,
  CONSTRAINT `fk_families_commune_id`
    FOREIGN KEY (`commune_id`) REFERENCES `admin_units` (`id`)
    ON DELETE SET NULL
    ON UPDATE CASCADE,
  CONSTRAINT `fk_families_legacy_province_id`
    FOREIGN KEY (`legacy_province_id`) REFERENCES `admin_units` (`id`)
    ON DELETE SET NULL
    ON UPDATE CASCADE,
  CONSTRAINT `fk_families_legacy_district_id`
    FOREIGN KEY (`legacy_district_id`) REFERENCES `admin_units` (`id`)
    ON DELETE SET NULL
    ON UPDATE CASCADE,
  CONSTRAINT `fk_families_legacy_commune_id`
    FOREIGN KEY (`legacy_commune_id`) REFERENCES `admin_units` (`id`)
    ON DELETE SET NULL
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3) members
CREATE TABLE IF NOT EXISTS `members` (
  `id` CHAR(36) NOT NULL,
  `family_id` CHAR(36) NOT NULL,
  `full_name` VARCHAR(255) NOT NULL,
  `date_of_birth` DATE NULL,
  `date_of_death` DATE NULL,
  `gender` ENUM('male','female') NULL,
  `occupation` VARCHAR(255) NULL,
  `address` VARCHAR(255) NULL,
  `photo_url` VARCHAR(255) NULL,
  `parent_id` CHAR(36) NULL,
  `order_of_birth` INT NULL,
  `relationship` ENUM('parent','spouse','child','sibling') NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_members_family_id` (`family_id`),
  KEY `idx_members_parent_id` (`parent_id`),
  CONSTRAINT `fk_members_family_id`
    FOREIGN KEY (`family_id`) REFERENCES `families` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT `fk_members_parent_id`
    FOREIGN KEY (`parent_id`) REFERENCES `members` (`id`)
    ON DELETE SET NULL
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4) family_connections
CREATE TABLE IF NOT EXISTS `family_connections` (
  `id` CHAR(36) NOT NULL,
  `family_id_1` CHAR(36) NOT NULL,
  `family_id_2` CHAR(36) NOT NULL,
  `relationship` ENUM('spouse','sibling') NOT NULL,
  `status` ENUM('pending','accepted','rejected','cancelled') NOT NULL DEFAULT 'pending',
  `requested_by_user_id` CHAR(36) NOT NULL,
  `requested_by_family_id` CHAR(36) NOT NULL,
  `target_family_id` CHAR(36) NOT NULL,
  `responded_at` TIMESTAMP NULL DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_family_connections_pair` (`family_id_1`, `family_id_2`),
  KEY `idx_family_connections_status_target` (`status`, `target_family_id`),
  KEY `idx_family_connections_requested_by_user` (`requested_by_user_id`),
  CONSTRAINT `fk_family_connections_family_id_1`
    FOREIGN KEY (`family_id_1`) REFERENCES `families` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT `fk_family_connections_family_id_2`
    FOREIGN KEY (`family_id_2`) REFERENCES `families` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT `fk_family_connections_requested_by_user_id`
    FOREIGN KEY (`requested_by_user_id`) REFERENCES `users` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT `fk_family_connections_requested_by_family_id`
    FOREIGN KEY (`requested_by_family_id`) REFERENCES `families` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT `fk_family_connections_target_family_id`
    FOREIGN KEY (`target_family_id`) REFERENCES `families` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5) permissions
CREATE TABLE IF NOT EXISTS `permissions` (
  `id` CHAR(36) NOT NULL,
  `user_id` CHAR(36) NOT NULL,
  `family_id` CHAR(36) NOT NULL,
  `permission` ENUM('view','edit','admin') NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_permissions_user_family` (`user_id`, `family_id`),
  KEY `idx_permissions_family_id` (`family_id`),
  CONSTRAINT `fk_permissions_user_id`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT `fk_permissions_family_id`
    FOREIGN KEY (`family_id`) REFERENCES `families` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6) family_cases (connected component / "family case")
CREATE TABLE IF NOT EXISTS `family_cases` (
  `id` CHAR(36) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7) family_case_families (membership: each family belongs to a case)
CREATE TABLE IF NOT EXISTS `family_case_families` (
  `id` CHAR(36) NOT NULL,
  `case_id` CHAR(36) NOT NULL,
  `family_id` CHAR(36) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_family_case_families_family` (`family_id`),
  KEY `idx_family_case_families_case_id` (`case_id`),
  CONSTRAINT `fk_family_case_families_case_id`
    FOREIGN KEY (`case_id`) REFERENCES `family_cases` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT `fk_family_case_families_family_id`
    FOREIGN KEY (`family_id`) REFERENCES `families` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8) member_links (cross-family member connection with request/accept workflow)
CREATE TABLE IF NOT EXISTS `member_links` (
  `id` CHAR(36) NOT NULL,
  `member_id_1` CHAR(36) NOT NULL,
  `member_id_2` CHAR(36) NOT NULL,
  `relationship` ENUM('spouse','sibling','parent_child') NOT NULL,
  `parent_member_id` CHAR(36) NULL,
  `child_member_id` CHAR(36) NULL,
  `status` ENUM('pending','accepted','rejected','cancelled') NOT NULL DEFAULT 'pending',
  `requested_by_user_id` CHAR(36) NOT NULL,
  `requested_by_family_id` CHAR(36) NOT NULL,
  `requested_by_member_id` CHAR(36) NOT NULL,
  `target_family_id` CHAR(36) NOT NULL,
  `target_member_id` CHAR(36) NOT NULL,
  `responded_at` TIMESTAMP NULL DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_member_links_pair` (`member_id_1`, `member_id_2`),
  KEY `idx_member_links_status_target_family` (`status`, `target_family_id`),
  KEY `idx_member_links_requested_by_user` (`requested_by_user_id`),
  KEY `idx_member_links_parent_member_id` (`parent_member_id`),
  KEY `idx_member_links_child_member_id` (`child_member_id`),
  CONSTRAINT `fk_member_links_member_id_1`
    FOREIGN KEY (`member_id_1`) REFERENCES `members` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT `fk_member_links_member_id_2`
    FOREIGN KEY (`member_id_2`) REFERENCES `members` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT `fk_member_links_parent_member_id`
    FOREIGN KEY (`parent_member_id`) REFERENCES `members` (`id`)
    ON DELETE SET NULL
    ON UPDATE CASCADE,
  CONSTRAINT `fk_member_links_child_member_id`
    FOREIGN KEY (`child_member_id`) REFERENCES `members` (`id`)
    ON DELETE SET NULL
    ON UPDATE CASCADE,
  CONSTRAINT `fk_member_links_requested_by_user_id`
    FOREIGN KEY (`requested_by_user_id`) REFERENCES `users` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT `fk_member_links_requested_by_family_id`
    FOREIGN KEY (`requested_by_family_id`) REFERENCES `families` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT `fk_member_links_requested_by_member_id`
    FOREIGN KEY (`requested_by_member_id`) REFERENCES `members` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT `fk_member_links_target_family_id`
    FOREIGN KEY (`target_family_id`) REFERENCES `families` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT `fk_member_links_target_member_id`
    FOREIGN KEY (`target_member_id`) REFERENCES `members` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
