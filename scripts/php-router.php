<?php
// Router untuk `php -S` (dev:local): semua request dilayani API publik admin PHP.
$admin = getenv('ADMIN_DIR') ?: dirname(__DIR__) . '/../projects';
chdir($admin);
require $admin . '/public-api.php';
