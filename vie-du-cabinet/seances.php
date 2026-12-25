<?php
/* Séances de sport entre collègues du cabinet. Accès par le lien de l'équipe : seule l'empreinte du code figure ici.
   Les séances sont gardées hors du dossier public, puis effacées une fois passées. Aucune donnée de santé. */
const CLE = '5f4517a5537ecf452ce4b43310fca952b7b8e2d5b9d88b31dc482c056282bb36';
date_default_timezone_set('Europe/Paris');
header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: no-store'); header('X-Robots-Tag: noindex');
function fin($c, $o) { http_response_code($c); echo json_encode($o, JSON_UNESCAPED_UNICODE); exit; }
if (!hash_equals(CLE, hash('sha256', isset($_SERVER['HTTP_X_EQUIPE']) ? (string) $_SERVER['HTTP_X_EQUIPE'] : ''))) { usleep(400000); fin(403, ['err' => 'acces']); }
$dos = getenv('VIE_DOSSIER') ?: dirname($_SERVER['DOCUMENT_ROOT']) . '/paramedi15-prive';
if (!is_dir($dos)) { @mkdir($dos, 0700); }
$F = @fopen($dos . '/seances.json', 'c+'); if (!$F) fin(500, ['err' => 'dossier']);
flock($F, LOCK_EX); $T = json_decode((string) stream_get_contents($F), true); $L = is_array($T) && isset($T['s']) ? $T['s'] : []; $G = is_array($T) && isset($T['g']) ? $T['g'] : [];
$auj = date('Y-m-d'); $n0 = count($L);
$L = array_values(array_filter($L, function ($s) use ($auj) { return $s['fin'] >= $auj; }));
function garder() { global $F, $L, $G; ftruncate($F, 0); rewind($F); fwrite($F, json_encode(['s' => $L, 'g' => $G], JSON_UNESCAPED_UNICODE)); fflush($F); }
if (count($L) !== $n0) garder();
$R = []; $moi = isset($_SERVER['HTTP_X_MOI']) && preg_match('/^[a-f0-9]{32}$/', $_SERVER['HTTP_X_MOI']) ? hash('sha256', $_SERVER['HTTP_X_MOI']) : '';
function vue($s) { global $moi; $p = []; $d = false; foreach ($s['avec'] as $a) { $p[] = $a['p']; if ($moi && $a['k'] === $moi) $d = true; }
    return ['id' => $s['id'], 'p' => $s['p'], 's' => $s['s'], 'j' => $s['j'], 'h' => $s['h'], 'l' => $s['l'], 'm' => $s['m'], 'avec' => $p, 'mien' => $moi && $s['k'] === $moi, 'dedans' => $d]; }
function txt($v, $n) { return is_string($v) ? mb_substr(trim(preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $v)), 0, $n, 'UTF-8') : ''; }
function adr($v) { $v = txt($v, 100); return filter_var($v, FILTER_VALIDATE_EMAIL) && !preg_match('/[\s,;<>]/', $v) ? $v : ''; }
function quand($s) { if ($s['j'] === 'semaine') return 'Dans la semaine, jour à choisir ensemble'; if ($s['j'] === 'mois') return 'Dans le mois, jour à choisir ensemble';
    $J = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi']; $M = ['', 'janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']; $t = strtotime($s['j']);
    return $J[(int) date('w', $t)] . ' ' . (date('j', $t) === '1' ? '1er' : date('j', $t)) . ' ' . $M[(int) date('n', $t)] . ($s['h'] ? ' à ' . (int) $s['h'] . 'h' . (substr($s['h'], 3) === '00' ? '' : substr($s['h'], 3)) : ''); }
function sport($s) { return $s['s'] ? implode(' ou ', $s['s']) : 'Sport au choix'; }
function lien($s) { return 'https://paramedi15.fr/actualites/#c=' . $_SERVER['HTTP_X_EQUIPE'] . '&s=' . $s['id']; }
function cle($n) { return mb_strtolower(trim($n), 'UTF-8'); }
function prevenir($a, $o, $t, $s) { if (!$a) return false;
    $c = $t . "\n\n" . sport($s) . "\n" . quand($s) . ($s['l'] ? "\nOù : " . $s['l'] : '') . "\n\nVoir la séance dans le calendrier : " . lien($s) . "\n\nMessage automatique : inutile d’y répondre.\n";
    $h = "From: =?UTF-8?B?" . base64_encode('Paramédi15') . "?= <vie-du-cabinet@paramedi15.fr>\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64";
    return @mail($a, '=?UTF-8?B?' . base64_encode($o) . '?=', chunk_split(base64_encode($c)), $h); }
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $D = json_decode((string) file_get_contents('php://input', false, null, 0, 6000), true); if (!is_array($D) || !$moi) fin(400, ['err' => 'demande']);
    $a = isset($D['a']) ? $D['a'] : ''; $g = function ($k, $n) use ($D) { return txt(isset($D[$k]) ? $D[$k] : '', $n); };
    $p = $g('p', 40); $r = adr(isset($D['r']) ? $D['r'] : ''); $t = preg_replace('/[^\d+]/', '', $g('t', 25)); if (!preg_match('/^(\+\d{8,14}|0\d{9})$/', $t)) $t = '';
    if ($a === 'proposer') {
        $j = $g('j', 10); $s = []; foreach (array_slice(isset($D['s']) && is_array($D['s']) ? $D['s'] : [], 0, 12) as $x) { $x = txt($x, 40); if ($x) $s[] = $x; }
        if ($j === 'semaine') $z = date('Y-m-d', strtotime('+7 days')); elseif ($j === 'mois') $z = date('Y-m-d', strtotime('+31 days'));
        else { $e = array_map('intval', explode('-', $j)); if (!preg_match('/^\d{4}-\d\d-\d\d$/', $j) || !checkdate($e[1], $e[2], $e[0]) || $j < $auj || $j > date('Y-m-d', strtotime('+1 year'))) fin(400, ['err' => 'jour']); $z = $j; }
        $h = $g('h', 5); if (!preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $h) || $z !== $j) $h = '';
        if (!$p) fin(400, ['err' => 'prenom']); if (count($L) >= 80) fin(429, ['err' => 'plein']);
        $R['id'] = bin2hex(random_bytes(6)); $L[] = ['id' => $R['id'], 'p' => $p, 's' => $s, 'j' => $j, 'h' => $h, 'l' => $g('l', 90), 'm' => $g('m', 200), 'fin' => $z, 'r' => $r, 't' => $t, 'k' => $moi, 'avec' => []]; garder(); $n = $L[count($L) - 1];
        $vus = $r ? [strtolower($r) => 1] : []; $R['mails'] = 0; $R['sms'] = [];
        foreach ($s as $x) if (isset($G[cle($x)])) foreach ($G[cle($x)]['m'] as $q) { if ($q['k'] === $moi) continue;
            if ($q['r'] && !isset($vus[strtolower($q['r'])])) { $vus[strtolower($q['r'])] = 1; if (prevenir($q['r'], $p . ' propose : ' . mb_strtolower(sport($n), 'UTF-8'), 'Bonjour ' . $q['p'] . ",\n\n" . $p . ' propose une séance à votre groupe. Pour venir, ouvrez le lien et touchez « Je viens ».', $n)) $R['mails']++; }
            if ($q['t'] && $q['t'] !== $t && !in_array($q['t'], $R['sms'])) $R['sms'][] = $q['t']; }
    } elseif ($a === 'groupe') {
        $n = $g('n', 40); $c = cle($n); if (!$p) fin(400, ['err' => 'prenom']); if (!$c) fin(400, ['err' => 'nom']); if (!$r && !$t) fin(400, ['err' => 'contact']);
        if (!isset($G[$c])) { if (count($G) >= 30) fin(429, ['err' => 'plein']); $G[$c] = ['n' => mb_strtoupper(mb_substr($n, 0, 1, 'UTF-8'), 'UTF-8') . mb_substr($n, 1, null, 'UTF-8'), 'm' => []]; }
        $G[$c]['m'] = array_values(array_filter($G[$c]['m'], function ($x) use ($moi, $r, $t) { return $x['k'] !== $moi && !($r && strtolower($x['r']) === strtolower($r)) && !($t && $x['t'] === $t); }));
        if (count($G[$c]['m']) >= 40) fin(429, ['err' => 'plein']); $G[$c]['m'][] = ['p' => $p, 'r' => $r, 't' => $t, 'k' => $moi]; garder();
    } elseif ($a === 'sortir') {
        $c = cle($g('n', 40)); if (isset($G[$c])) { $G[$c]['m'] = array_values(array_filter($G[$c]['m'], function ($x) use ($moi) { return $x['k'] !== $moi; })); if (!$G[$c]['m']) unset($G[$c]); garder(); }
    } else {
        $i = -1; foreach ($L as $n => $s) if ($s['id'] === $g('id', 12)) $i = $n; if ($i < 0) fin(404, ['err' => 'finie']); $s = $L[$i]; $q = null; foreach ($s['avec'] as $n => $x) if ($x['k'] === $moi) $q = $n;
        if ($a === 'rejoindre') { if (!$p) fin(400, ['err' => 'prenom']);
            if ($q === null && $s['k'] !== $moi) { if (count($s['avec']) >= 30) fin(429, ['err' => 'plein']); $L[$i]['avec'][] = ['p' => $p, 'r' => $r, 'k' => $moi]; garder(); $R['mail'] = prevenir($s['r'], $p . ' vient avec vous', 'Bonjour ' . $s['p'] . ",\n\n" . $p . ' rejoint votre séance.', $s); }
            $R['tel'] = $s['t'];
        } elseif ($a === 'quitter') { if ($q !== null) { $x = $s['avec'][$q]; array_splice($L[$i]['avec'], $q, 1); garder(); $R['mail'] = prevenir($s['r'], $x['p'] . ' ne peut plus venir', 'Bonjour ' . $s['p'] . ",\n\n" . $x['p'] . ' ne peut finalement plus venir.', $s); }
        } elseif ($a === 'annuler') { if ($s['k'] !== $moi) fin(403, ['err' => 'autre']); array_splice($L, $i, 1); garder(); foreach ($s['avec'] as $x) prevenir($x['r'], 'Séance annulée', 'Bonjour ' . $x['p'] . ",\n\n" . $s['p'] . ' a annulé cette séance.', $s);
        } else fin(400, ['err' => 'demande']);
    }
}
usort($L, function ($a, $b) { $f = function ($s) { return ($s['j'] === $s['fin'] ? '0' : '1') . $s['fin'] . ($s['h'] ?: '99'); }; return strcmp($f($a), $f($b)); });
$R['liste'] = array_map('vue', $L); $R['groupes'] = []; ksort($G); foreach ($G as $x) { $d = false; $n = []; foreach ($x['m'] as $q) { $n[] = $q['p']; if ($moi && $q['k'] === $moi) $d = true; } $R['groupes'][] = ['n' => $x['n'], 'qui' => $n, 'dedans' => $d]; } fin(200, $R);
