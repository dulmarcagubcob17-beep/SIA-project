<?php
// Fisherfolk registry + boat details. Staff: full CRUD. Fisherfolk: own profile only (read).
require_once __DIR__ . '/_auth.php';
require_once __DIR__ . '/_rules.php';
cors();

function ff_fields(array $in, ?int $exceptId): array {
    need_fields($in, ['full_name']);
    $boatType = rule_boat_type($in['boat_type'] ?? 'motorized');
    $reg = isset($in['boat_registration_no']) && trim($in['boat_registration_no']) !== '' ? trim($in['boat_registration_no']) : null;
    rule_unique('fisherfolk', 'boat_registration_no', $reg, $exceptId, 'Boat registration number already exists');
    return [trim($in['full_name']), $in['contact_number'] ?? null, $in['address'] ?? null,
            $in['boat_name'] ?? null, $reg, $boatType];
}

switch (method()) {
    case 'GET':
        $u = require_role('staff', 'fisherfolk');
        $id = id_param();
        if ($u['role'] === 'fisherfolk') {
            // Fisherfolk can only see their own record.
            if ($id !== null && $id !== (int)$u['fisherfolk_id']) fail(403, 'You can only view your own record');
            $id = (int)$u['fisherfolk_id'];
        }
        if ($id) {
            $st = db()->prepare('SELECT * FROM fisherfolk WHERE id = ?');
            $st->execute([$id]);
            respond($st->fetch() ?: fail(404, 'Fisherfolk not found'));
        }
        respond(db()->query('SELECT * FROM fisherfolk ORDER BY full_name')->fetchAll());

    case 'POST':
        require_role('staff');
        $in = body();
        $f = ff_fields($in, null);
        $pdo = db();
        $pdo->beginTransaction();
        try {
            $st = $pdo->prepare('INSERT INTO fisherfolk (full_name, contact_number, address, boat_name, boat_registration_no, boat_type) VALUES (?,?,?,?,?,?)');
            $st->execute($f);
            $fid = (int)$pdo->lastInsertId();
            // Optional login account for the new fisherfolk.
            if (!empty($in['username']) || !empty($in['password'])) {
                need_fields($in, ['username', 'password']);
                if (strlen((string)$in['password']) < 6) fail(422, 'Password must be at least 6 characters');
                rule_unique('users', 'username', $in['username'], null, 'Username already exists');
                $st = $pdo->prepare('INSERT INTO users (username, password_hash, role, fisherfolk_id) VALUES (?,?,?,?)');
                $st->execute([$in['username'], password_hash((string)$in['password'], PASSWORD_DEFAULT), 'fisherfolk', $fid]);
            }
            $pdo->commit();
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            throw $e;
        }
        respond(['id' => $fid], 201);

    case 'PUT':
        require_role('staff');
        $id = id_param() ?? fail(400, 'id is required');
        row_exists('fisherfolk', $id) || fail(404, 'Fisherfolk not found');
        $f = ff_fields(body(), $id);
        $f[] = $id;
        $st = db()->prepare('UPDATE fisherfolk SET full_name=?, contact_number=?, address=?, boat_name=?, boat_registration_no=?, boat_type=? WHERE id=?');
        $st->execute($f);
        respond(['message' => 'Fisherfolk updated']);

    case 'DELETE':
        require_role('staff');
        $id = id_param() ?? fail(400, 'id is required');
        row_exists('fisherfolk', $id) || fail(404, 'Fisherfolk not found');
        rule_fisherfolk_unused($id);
        $st = db()->prepare('DELETE FROM fisherfolk WHERE id = ?'); // linked user is removed by ON DELETE CASCADE
        $st->execute([$id]);
        respond(['message' => 'Fisherfolk deleted']);

    default:
        fail(405, 'Method not allowed');
}
