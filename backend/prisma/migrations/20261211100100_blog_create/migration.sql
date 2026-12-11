-- CreateTable
CREATE TABLE `blog` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(255) NOT NULL,
    `slug` VARCHAR(255) NOT NULL,
    `detail` TEXT NOT NULL,
    `image_url` VARCHAR(500) NULL,
    `dictation_id` INTEGER NULL,
    `category` VARCHAR(100) NULL,
    `keyword` VARCHAR(255) NULL,
    `description` VARCHAR(500) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `blog_slug_key`(`slug`),
    INDEX `blog_dictation_id_idx`(`dictation_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `blog` ADD CONSTRAINT `blog_dictation_id_fkey` FOREIGN KEY (`dictation_id`) REFERENCES `dictation`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
