<?php
// Helper: database connection + JSON helpers. Never called directly.
// Credentials come from a config file or environment variables, never hard-coded.
date_default_timezone_set('Asia/Manila');

function cors(): void {
    $origin = getenv('ALLOWED_ORIGIN') ?: 'http://localhost:5173';
    header("Access-Control-Allow-Origin: $origin");
    header('Access-Control-Allow-Credentials: true');
    header('Access-Control-Allow-Headers: Content-Type');
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    header('Content-Type: application/json; charset=utf-8');
    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') { http_response_code(204); exit; }
}

// Look up a setting by several common names: environment, Apache SetEnv, or $_ENV.
function env_first(array $names): ?string {
    foreach ($names as $n) {
        foreach ([getenv($n), $_SERVER[$n] ?? null, $_ENV[$n] ?? null] as $v) {
            if ($v !== false && $v !== null && $v !== '') return (string)$v;
        }
    }
    return null;
}

// Flatten a config (array, nested array or defined constants) into lower-case key => value.
function flatten_config($c, array $before = []): array {
    $flat = [];
    $walk = function ($a) use (&$flat, &$walk) {
        foreach ($a as $k => $v) {
            if (is_array($v)) $walk($v); else $flat[strtolower((string)$k)] = $v;
        }
    };
    if (is_array($c)) $walk($c);
    foreach (array_diff_key(get_defined_constants(true)['user'] ?? [], $before) as $k => $v) {
        $flat[strtolower($k)] = $v;
    }
    return $flat;
}

// The server keeps its own settings in config.php two folders above api/ (outside the public folder).
function server_config(): array {
    static $cache = null;
    if ($cache !== null) return $cache;
    $p = dirname(__DIR__, 2) . '/config.php';
    if (!is_file($p)) return $cache = [];
    $before = get_defined_constants(true)['user'] ?? [];
    $c = (function () use ($p) { return require $p; })();
    return $cache = flatten_config($c, $before);
}

// Where the settings come from, in order:
//  1) api/config.local.php (your PC only, ignored by git)
//  2) the server's config.php (two folders above api/)
//  3) environment variables   4) DATABASE_URL   5) XAMPP defaults
function db_settings(): array {
    $cfg = [];
    $local = __DIR__ . '/config.local.php';
    if (is_file($local)) {
        $c = (function () use ($local) { return require $local; })();
        if (is_array($c)) $cfg = flatten_config($c);
    }
    $cfg = $cfg + server_config();

    $pick = function (array $keys, array $envNames) use ($cfg) {
        foreach ($keys as $k) if (isset($cfg[$k]) && $cfg[$k] !== '') return (string)$cfg[$k];
        return env_first($envNames);
    };
    $host = $pick(['db_host', 'host', 'hostname', 'db_hostname', 'db_server', 'mysql_host', 'database_host', 'server'], ['DB_HOST', 'MYSQL_HOST', 'MYSQLHOST', 'DATABASE_HOST', 'DB_SERVER', 'DB_HOSTNAME']);
    $name = $pick(['db_name', 'database', 'dbname', 'db_database', 'mysql_database', 'database_name', 'name'], ['DB_NAME', 'DB_DATABASE', 'MYSQL_DATABASE', 'MYSQLDATABASE', 'DATABASE_NAME']);
    $user = $pick(['db_user', 'db_username', 'username', 'user', 'mysql_user', 'database_user'], ['DB_USER', 'DB_USERNAME', 'MYSQL_USER', 'MYSQLUSER', 'DATABASE_USER']);
    $pass = $pick(['db_pass', 'db_password', 'password', 'pass', 'mysql_password', 'database_password'], ['DB_PASS', 'DB_PASSWORD', 'MYSQL_PASSWORD', 'MYSQL_PWD', 'MYSQLPASSWORD', 'DATABASE_PASSWORD']);
    $port = $pick(['db_port', 'port', 'mysql_port'], ['DB_PORT', 'MYSQL_PORT', 'MYSQLPORT']);

    $url = env_first(['DATABASE_URL', 'MYSQL_URL', 'DB_URL']);
    if ($url && ($u = parse_url($url)) && isset($u['host'])) {
        $host = $host ?? $u['host'];
        $port = $port ?? (isset($u['port']) ? (string)$u['port'] : null);
        $user = $user ?? (isset($u['user']) ? urldecode($u['user']) : null);
        $pass = $pass ?? (isset($u['pass']) ? urldecode($u['pass']) : null);
        $name = $name ?? (isset($u['path']) ? ltrim($u['path'], '/') : null);
    }
    $host = $host ?? 'localhost';
    if ($port === null && strpos($host, ':') !== false) [$host, $port] = explode(':', $host, 2);
    return [
        'host' => $host, 'port' => $port,
        'name' => $name ?? 'dulmar_isdapresyo', 'user' => $user ?? 'root', 'pass' => $pass ?? '',
    ];
}

function db(): PDO {
    static $pdo = null;
    if ($pdo) return $pdo;
    $c = db_settings();
    $dsn = 'mysql:host=' . $c['host'] . ($c['port'] ? ';port=' . $c['port'] : '') . ';dbname=' . $c['name'] . ';charset=utf8mb4';
    try {
        $pdo = new PDO($dsn, $c['user'], $c['pass'], [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
    } catch (PDOException $e) {
        error_log('DB connection failed: ' . $e->getMessage());
        fail(500, 'Database connection failed');
    }
    return $pdo;
}

function respond($data, int $code = 200): void {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function fail(int $code, string $message, array $extra = []): void {
    respond(['error' => $message] + $extra, $code);
}

function body(): array {
    $raw = file_get_contents('php://input');
    if ($raw === '' || $raw === false) return [];
    $data = json_decode($raw, true);
    if (!is_array($data)) fail(400, 'Invalid JSON body');
    return $data;
}

function method(): string { return $_SERVER['REQUEST_METHOD']; }

function id_param(): ?int {
    if (!isset($_GET['id'])) return null;
    $id = filter_var($_GET['id'], FILTER_VALIDATE_INT);
    if ($id === false || $id < 1) fail(400, 'Invalid id');
    return $id;
}