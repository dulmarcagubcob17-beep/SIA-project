<?php
// POST = login, GET = who am I, DELETE = logout
require_once __DIR__ . '/_rules.php';
require_once __DIR__ . '/_auth.php';
cors();

switch (method()) {
    case 'POST':
        $in = body();
        need_fields($in, ['username', 'password']);
        $st = db()->prepare('SELECT id, username, password_hash, role, fisherfolk_id FROM users WHERE username = ?');
        $st->execute([$in['username']]);
        $u = $st->fetch();
        if (!$u || !password_verify((string)$in['password'], $u['password_hash'])) fail(401, 'Wrong username or password');
        start_session();
        session_regenerate_id(true);
        $_SESSION['uid'] = (int)$u['id'];
        unset($u['password_hash']);
        respond($u);
    case 'GET':
        $u = current_user();
        if (!$u) fail(401, 'Not logged in');
        respond($u);
    case 'DELETE':
        start_session();
        $_SESSION = [];
        session_destroy();
        respond(['message' => 'Logged out']);
    default:
        fail(405, 'Method not allowed');
}
