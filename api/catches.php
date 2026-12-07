<?php
// Catch records. Staff: full CRUD. Fisherfolk: read their OWN catches only.
require_once __DIR__ . '/_auth.php';
require_once __DIR__ . '/_rules.php';
cors();

const CATCH_SELECT = 'SELECT c.id, c.fisherfolk_id, f.full_name AS fisherfolk_name, c.species_id, s.name AS species_name,
        c.kilos, c.price_per_kilo, ROUND(c.kilos * c.price_per_kilo, 2) AS total_value, c.catch_date, c.recorded_by, c.created_at
    FROM catches c JOIN fisherfolk f ON f.id = c.fisherfolk_id JOIN species s ON s.id = c.species_id';

switch (method()) {
    case 'GET':
        $u = require_role('staff', 'fisherfolk');
        $where = []; $args = [];
        if ($u['role'] === 'fisherfolk') {
            // Rule: fisherfolk only see their own catches; any fisherfolk_id filter is ignored.
            $where[] = 'c.fisherfolk_id = ?'; $args[] = (int)$u['fisherfolk_id'];
        } elseif (isset($_GET['fisherfolk_id'])) {
            $where[] = 'c.fisherfolk_id = ?'; $args[] = (int)$_GET['fisherfolk_id'];
        }
        if (isset($_GET['species_id'])) { $where[] = 'c.species_id = ?'; $args[] = (int)$_GET['species_id']; }
        if (isset($_GET['from'])) { $where[] = 'c.catch_date >= ?'; $args[] = $_GET['from']; }
        if (isset($_GET['to']))   { $where[] = 'c.catch_date <= ?'; $args[] = $_GET['to']; }
        if ($id = id_param()) { $where[] = 'c.id = ?'; $args[] = $id; }
        $sql = CATCH_SELECT . ($where ? ' WHERE ' . implode(' AND ', $where) : '') . ' ORDER BY c.catch_date DESC, c.id DESC';
        $st = db()->prepare($sql);
        $st->execute($args);
        $rows = $st->fetchAll();
        if ($id) respond($rows[0] ?? fail(404, 'Catch not found'));
        respond($rows);

    case 'POST':
        $u = require_role('staff');
        $in = body();
        need_fields($in, ['fisherfolk_id', 'species_id', 'kilos', 'price_per_kilo', 'catch_date']);
        rule_fisherfolk_registered((int)$in['fisherfolk_id']);
        rule_species_registered((int)$in['species_id']);
        [$kilos, $price, $date] = rule_catch_values($in);
        $st = db()->prepare('INSERT INTO catches (fisherfolk_id, species_id, recorded_by, kilos, price_per_kilo, catch_date) VALUES (?,?,?,?,?,?)');
        $st->execute([(int)$in['fisherfolk_id'], (int)$in['species_id'], $u['id'], $kilos, $price, $date]);
        respond(['id' => (int)db()->lastInsertId()], 201);

    case 'PUT':
        require_role('staff');
        $id = id_param() ?? fail(400, 'id is required');
        row_exists('catches', $id) || fail(404, 'Catch not found');
        $in = body();
        need_fields($in, ['fisherfolk_id', 'species_id', 'kilos', 'price_per_kilo', 'catch_date']);
        rule_fisherfolk_registered((int)$in['fisherfolk_id']);
        rule_species_registered((int)$in['species_id']);
        [$kilos, $price, $date] = rule_catch_values($in);
        $st = db()->prepare('UPDATE catches SET fisherfolk_id=?, species_id=?, kilos=?, price_per_kilo=?, catch_date=? WHERE id=?');
        $st->execute([(int)$in['fisherfolk_id'], (int)$in['species_id'], $kilos, $price, $date, $id]);
        respond(['message' => 'Catch updated']);

    case 'DELETE':
        require_role('staff');
        $id = id_param() ?? fail(400, 'id is required');
        row_exists('catches', $id) || fail(404, 'Catch not found');
        $st = db()->prepare('DELETE FROM catches WHERE id = ?');
        $st->execute([$id]);
        respond(['message' => 'Catch deleted']);

    default:
        fail(405, 'Method not allowed');
}
