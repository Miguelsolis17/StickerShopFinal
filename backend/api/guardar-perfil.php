<?php
header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../config/database.php";

function responder($success, $message, $extra = []) {
    echo json_encode(array_merge([
        "success" => $success,
        "message" => $message
    ], $extra));
    exit;
}

$fotoGuardada = null;

try {
    if ($_SERVER["REQUEST_METHOD"] !== "POST") {
        http_response_code(405);
        responder(false, "Método no permitido.");
    }

    $nombre = trim($_POST["nombre"] ?? "");
    $edad = $_POST["edad"] ?? "";
    $sangre = trim($_POST["sangre"] ?? "");
    $alergias = trim($_POST["alergias"] ?? "");
    $enfermedad = trim($_POST["enfermedad"] ?? "");
    $medicamentos = trim($_POST["medicamentos"] ?? "");
    $contacto = trim($_POST["contacto"] ?? "");
    $telefono = trim($_POST["telefono"] ?? "");

    if ($nombre === "") {
        http_response_code(400);
        responder(false, "El nombre es obligatorio.");
    }

    if ($edad !== "" &&
        (!ctype_digit((string)$edad) || (int)$edad < 0 || (int)$edad > 120)) {
        http_response_code(400);
        responder(false, "La edad no es válida.");
    }

    // Validar fotografía
    if (!isset($_FILES["foto"]) ||
        $_FILES["foto"]["error"] !== UPLOAD_ERR_OK) {
        http_response_code(400);
        responder(false, "Debes seleccionar una fotografía válida.");
    }

    $archivo = $_FILES["foto"];

    if ($archivo["size"] > 5 * 1024 * 1024) {
        http_response_code(400);
        responder(false, "La fotografía no puede superar 5 MB.");
    }

    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = $finfo->file($archivo["tmp_name"]);

    $tiposPermitidos = [
        "image/jpeg" => "jpg",
        "image/png" => "png",
        "image/webp" => "webp"
    ];

    if (!isset($tiposPermitidos[$mime])) {
        http_response_code(400);
        responder(false, "Formato no permitido. Usa JPG, PNG o WebP.");
    }

    // Crear nombre aleatorio para la fotografía
    $carpeta = __DIR__ . "/../uploads/fotos/";

    if (!is_dir($carpeta) &&
        !@mkdir($carpeta, 0750, true) &&
        !is_dir($carpeta)) {
        throw new Exception("No se pudo crear la carpeta de fotografías.");
    }

    $nombreArchivo = bin2hex(random_bytes(16)) . "." . $tiposPermitidos[$mime];

    if (!move_uploaded_file(
        $archivo["tmp_name"],
        $carpeta . $nombreArchivo
    )) {
        throw new Exception("No se pudo guardar la fotografía.");
    }

    $fotoGuardada = $nombreArchivo;
    $rutaFoto = "fotos/" . $nombreArchivo;

    // Guardar información mediante una transacción
    $conexion->beginTransaction();

    $sqlCliente = "INSERT INTO clientes
        (nombre_completo, edad, foto_rostro)
        VALUES (:nombre, :edad, :foto)";

    $stmt = $conexion->prepare($sqlCliente);

    $stmt->execute([
        ":nombre" => $nombre,
        ":edad" => $edad !== "" ? (int)$edad : null,
        ":foto" => $rutaFoto
    ]);

    $idCliente = (int)$conexion->lastInsertId();

    $token = bin2hex(random_bytes(32));

    $sqlPerfil = "INSERT INTO perfiles_emergencia
        (id_cliente, tipo_sangre, alergias, enfermedades,
         medicamentos, token_qr)
        VALUES
        (:cliente, :sangre, :alergias, :enfermedad,
         :medicamentos, :token)";

    $stmt = $conexion->prepare($sqlPerfil);

    $stmt->execute([
        ":cliente" => $idCliente,
        ":sangre" => $sangre ?: null,
        ":alergias" => $alergias ?: null,
        ":enfermedad" => $enfermedad ?: null,
        ":medicamentos" => $medicamentos ?: null,
        ":token" => $token
    ]);

    $idPerfil = (int)$conexion->lastInsertId();

    // Registrar contacto si se proporcionaron ambos datos
    if ($contacto !== "" && $telefono !== "") {

        $sqlContacto = "INSERT INTO contactos_emergencia
            (id_perfil, nombre, telefono)
            VALUES (:perfil, :nombre, :telefono)";

        $stmt = $conexion->prepare($sqlContacto);

        $stmt->execute([
            ":perfil" => $idPerfil,
            ":nombre" => $contacto,
            ":telefono" => $telefono
        ]);
    }

    $conexion->commit();

    responder(true, "Perfil guardado correctamente.", [
        "id_cliente" => $idCliente,
        "id_perfil" => $idPerfil,
        "token" => $token
    ]);

} catch (Throwable $e) {

    if ($conexion->inTransaction()) {
        $conexion->rollBack();
    }

    if ($fotoGuardada !== null) {
        $ruta = __DIR__ . "/../uploads/fotos/" . $fotoGuardada;

        if (is_file($ruta)) {
            unlink($ruta);
        }
    }

    error_log($e->getMessage());

    http_response_code(500);
    responder(false, "No se pudo guardar el perfil. Revisa el servidor.");
}