<?php
// Species list. Read: staff + fisherfolk. Write: staff only.
require_once __DIR__ . '/_auth.php';
require_once __DIR__ . '/_rules.php';
cors();

switch (method()) {
    case 'GET':
        require_role('staff', 'fisherfolk');
        if ($id = id_param()) {
            $st = db()->prepare('SELECT * FROM species WHERE id = ?');
            $st->execute([$id]);
            $row = $st->fetch() ?: fail(404, 'Species not found');
            respond($row);
        }
        respond(db()->query('SELECT * FROM species ORDER BY name')->fetchAll());

    case 'POST':
        require_role('staff');
        $in = body();
        need_fields($in, ['name']);
        $name = trim($in['name']);
        rule_unique('species', 'name', $name, null, 'Species name already exists');
        $st = db()->prepare('INSERT INTO species (name, description) VALUES (?, ?)');
        $st->execute([$name, $in['description'] ?? null]);
        respond(['id' => (int)db()->lastInsertId(), 'name' => $name], 201);

    case 'PUT':
        require_role('staff');
        $id = id_param() ?? fail(400, 'id is required');
        row_exists('species', $id) || fail(404, 'Species not found');
        $in = body();
        need_fields($in, ['name']);
        $name = trim($in['name']);
        rule_unique('species', 'name', $name, $id, 'Species name already exists');
        $st = db()->prepare('UPDATE species SET name = ?, description = ? WHERE id = ?');
        $st->execute([$name, $in['description'] ?? null, $id]);
        respond(['message' => 'Species updated']);

    case 'DELETE':
        require_role('staff');
        $id = id_param() ?? fail(400, 'id is required');
        row_exists('species', $id) || fail(404, 'Species not found');
        rule_species_unused($id);
        $st = db()->prepare('DELETE FROM species WHERE id = ?');
        $st->execute([$id]);
        respond(['message' => 'Species deleted']);

    default:
        fail(405, 'Method not allowed');
}
