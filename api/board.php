<?php
// Key feature. GET only.
//   board.php                      PUBLIC  today's average price per kilo for every species
//   board.php?view=trend           PUBLIC  daily average price, last 30 days (optional &species_id=)
//   board.php?view=monthly&month=YYYY-MM   STAFF ONLY  catch volume per species for the month
// Averages are weighted by kilos: SUM(kilos*price) / SUM(kilos). No fisherfolk data is ever returned.
require_once __DIR__ . '/_auth.php';
require_once __DIR__ . '/_rules.php';
cors();

if (method() !== 'GET') fail(405, 'Method not allowed');
$view = $_GET['view'] ?? 'today';
$today = date('Y-m-d');

switch ($view) {
    case 'today':
        $st = db()->prepare('SELECT s.id AS species_id, s.name AS species,
                ROUND(SUM(c.kilos * c.price_per_kilo) / SUM(c.kilos), 2) AS avg_price_per_kilo,
                ROUND(SUM(c.kilos), 2) AS total_kilos
            FROM species s LEFT JOIN catches c ON c.species_id = s.id AND c.catch_date = ?
            GROUP BY s.id, s.name ORDER BY s.name');
        $st->execute([$today]);
        respond(['date' => $today, 'prices' => $st->fetchAll()]);

    case 'trend':
        $from = date('Y-m-d', strtotime('-29 days'));
        $sql = 'SELECT c.catch_date AS date, s.id AS species_id, s.name AS species,
                ROUND(SUM(c.kilos * c.price_per_kilo) / SUM(c.kilos), 2) AS avg_price_per_kilo
            FROM catches c JOIN species s ON s.id = c.species_id
            WHERE c.catch_date BETWEEN ? AND ?';
        $args = [$from, $today];
        if (isset($_GET['species_id'])) {
            $sid = filter_var($_GET['species_id'], FILTER_VALIDATE_INT);
            if ($sid === false || $sid < 1) fail(400, 'Invalid species_id');
            rule_species_registered($sid);
            $sql .= ' AND c.species_id = ?';
            $args[] = $sid;
        }
        $sql .= ' GROUP BY c.catch_date, s.id, s.name ORDER BY c.catch_date, s.name';
        $st = db()->prepare($sql);
        $st->execute($args);
        respond(['from' => $from, 'to' => $today, 'trend' => $st->fetchAll()]);

    case 'monthly':
        require_role('staff');
        $month = $_GET['month'] ?? date('Y-m');
        $d = DateTime::createFromFormat('Y-m-d', $month . '-01');
        if (!preg_match('/^\d{4}-\d{2}$/', $month) || !$d || $d->format('Y-m') !== $month) fail(400, 'month must be YYYY-MM');
        $start = $d->format('Y-m-01');
        $end = $d->format('Y-m-t');
        $st = db()->prepare('SELECT s.id AS species_id, s.name AS species,
                COUNT(c.id) AS catch_count,
                ROUND(COALESCE(SUM(c.kilos), 0), 2) AS total_kilos,
                ROUND(SUM(c.kilos * c.price_per_kilo) / SUM(c.kilos), 2) AS avg_price_per_kilo,
                ROUND(COALESCE(SUM(c.kilos * c.price_per_kilo), 0), 2) AS total_value
            FROM species s LEFT JOIN catches c ON c.species_id = s.id AND c.catch_date BETWEEN ? AND ?
            GROUP BY s.id, s.name ORDER BY total_kilos DESC, s.name');
        $st->execute([$start, $end]);
        respond(['month' => $month, 'report' => $st->fetchAll()]);

    default:
        fail(400, "Unknown view. Use today, trend or monthly");
}
