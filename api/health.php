<?php
require_once __DIR__ . '/_db.php';
cors();

try { db()->query('SELECT 1'); $dbStatus = 'ok'; }
catch (Throwable $e) { error_log($e->getMessage()); $dbStatus = 'error'; }

respond(['api' => 'ok', 'db' => $dbStatus, 'php' => PHP_VERSION, 'time' => date('c')]);