<?php
// Helper: sessions, login state and role checks. Never called directly.
require_once __DIR__ . '/_db.php';

function start_session(): void {
    if (session_status() === PHP_SESSION_NONE) {
        session_set_cookie_params(['httponly' => true, 'samesite' => 'Lax']);
        session_start();
    }
}

function current_user(): ?array {
    start_session();
    if (empty($_SESSION['uid'])) return null;
    $st = db()->prepare('SELECT id, username, role, fisherfolk_id FROM users WHERE id = ?');
    $st->execute([$_SESSION['uid']]);
    return $st->fetch() ?: null;
}

// 401 if not logged in, 403 if the role is not allowed.
function require_role(string ...$roles): array {
    $u = current_user();
    if (!$u) fail(401, 'Login required');
    if (!in_array($u['role'], $roles, true)) fail(403, 'Your role is not allowed to do this');
    return $u;
}
