<?php
header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../config/database.php";

function responder($success, $message, $extra = []) {
    echo json_encode(array_merge([
        "success" => $success,
        "message" => $message
    ], $extra), JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    if ($_SERVER["REQUEST_METHOD"] !== "GET") {
        http_response_code(405);
        responder(false, "Metodo no permitido.");
    }

    $token = trim($_GET["token"] ?? "");

    if (!preg_match("/^[a-f0-9]{64}$/", $token)) {
        http_response_code(400);
        responder(false, "Token de perfil no valido.");
    }

    $sql = "SELECT
                c.id_cliente,
                c.nombre_completo AS nombre,
                c.edad,
                c.foto_rostro,
                p.id_perfil,
                p.tipo_sangre AS sangre,
                p.alergias,
                p.enfermedades AS enfermedad,
                p.medicamentos,
                p.observaciones,
                p.token_qr,
                co.nombre AS contacto,
                co.telefono
            FROM perfiles_emergencia p
            INNER JOIN clientes c ON c.id_cliente = p.id_cliente
            LEFT JOIN contactos_emergencia co ON co.id_perfil = p.id_perfil
            WHERE p.token_qr = :token
            LIMIT 1";

    $stmt = $conexion->prepare($sql);
    $stmt->execute([":token" => $token]);
    $perfil = $stmt->fetch();

    if (!$perfil) {
        http_response_code(404);
        responder(false, "La ficha de emergencia no existe.");
    }

    responder(true, "Perfil encontrado.", ["perfil" => $perfil]);
} catch (Throwable $e) {
    error_log($e->getMessage());
    http_response_code(500);
    responder(false, "No se pudo cargar el perfil.");
}
