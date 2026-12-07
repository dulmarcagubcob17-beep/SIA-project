<?php
// Helper: every README rule, enforced in PHP. Never called directly.
require_once __DIR__ . '/_db.php';

function row_exists(string $table, int $id): bool {
    // $table is only ever a hard-coded name from this file, never user input.
    $st = db()->prepare("SELECT 1 FROM $table WHERE id = ?");
    $st->execute([$id]);
    return (bool)$st->fetchColumn();
}

function need_fields(array $in, array $fields): void {
    foreach ($fields as $f) {
        if (!isset($in[$f]) || trim((string)$in[$f]) === '') fail(422, "Field '$f' is required");
    }
}

// Rule: a catch cannot be recorded for a species that is not registered.
function rule_species_registered(int $species_id): void {
    if (!row_exists('species', $species_id)) fail(422, 'Species is not registered in the species list');
}

function rule_fisherfolk_registered(int $fisherfolk_id): void {
    if (!row_exists('fisherfolk', $fisherfolk_id)) fail(422, 'Fisherfolk is not registered');
}

// Kilos and price must be positive numbers; date must be a real, non-future date.
function rule_catch_values(array $in): array {
    if (!is_numeric($in['kilos']) || (float)$in['kilos'] <= 0 || (float)$in['kilos'] > 999999)
        fail(422, 'kilos must be a number greater than 0');
    if (!is_numeric($in['price_per_kilo']) || (float)$in['price_per_kilo'] <= 0 || (float)$in['price_per_kilo'] > 999999)
        fail(422, 'price_per_kilo must be a number greater than 0');
    $d = DateTime::createFromFormat('Y-m-d', (string)$in['catch_date']);
    if (!$d || $d->format('Y-m-d') !== $in['catch_date']) fail(422, 'catch_date must be YYYY-MM-DD');
    if ($in['catch_date'] > date('Y-m-d')) fail(422, 'catch_date cannot be in the future');
    return [round((float)$in['kilos'], 2), round((float)$in['price_per_kilo'], 2), $in['catch_date']];
}

// Rule: a species with recorded catches cannot be deleted (409).
function rule_species_unused(int $id): void {
    $st = db()->prepare('SELECT COUNT(*) FROM catches WHERE species_id = ?');
    $st->execute([$id]);
    if ($st->fetchColumn() > 0) fail(409, 'Species has recorded catches and cannot be deleted');
}

// Rule: a fisherfolk with recorded catches cannot be deleted (409).
function rule_fisherfolk_unused(int $id): void {
    $st = db()->prepare('SELECT COUNT(*) FROM catches WHERE fisherfolk_id = ?');
    $st->execute([$id]);
    if ($st->fetchColumn() > 0) fail(409, 'Fisherfolk has recorded catches and cannot be deleted');
}

function rule_unique(string $table, string $col, $value, ?int $exceptId, string $msg): void {
    if ($value === null || $value === '') return;
    // $table/$col are hard-coded by callers, never user input.
    $sql = "SELECT 1 FROM $table WHERE $col = ?" . ($exceptId ? ' AND id <> ?' : '');
    $st = db()->prepare($sql);
    $st->execute($exceptId ? [$value, $exceptId] : [$value]);
    if ($st->fetchColumn()) fail(409, $msg);
}

function rule_boat_type($v): string {
    if (!in_array($v, ['motorized', 'non-motorized', 'other'], true)) fail(422, "boat_type must be motorized, non-motorized or other");
    return $v;
}
