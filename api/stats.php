<?php
require_once __DIR__ . '/../includes/helpers.php';
require_admin();
require_method('GET');

$db = db();

$byStatus = ['pending' => 0, 'approved' => 0, 'cancelled' => 0];
foreach ($db->query('SELECT status, COUNT(*) AS total FROM appointments GROUP BY status') as $row) {
    $byStatus[$row['status']] = (int) $row['total'];
}

$count = fn(string $sql): int => (int) $db->query($sql)->fetchColumn();

respond(true, [
    'doctors' => $count('SELECT COUNT(*) FROM doctors WHERE is_active = 1'),
    'specialties' => $count('SELECT COUNT(*) FROM specialties'),
    'appointments' => array_sum($byStatus),
    'today' => $count("SELECT COUNT(*) FROM appointments WHERE appt_date = CURDATE() AND status <> 'cancelled'"),
    'by_status' => $byStatus,
    'by_specialty' => $db->query(
        "SELECT s.name, COUNT(a.id) AS total
         FROM specialties s
         LEFT JOIN doctors d ON d.specialty_id = s.id
         LEFT JOIN appointments a ON a.doctor_id = d.id AND a.status <> 'cancelled'
         GROUP BY s.id, s.name
         ORDER BY total DESC, s.name"
    )->fetchAll(),
]);
