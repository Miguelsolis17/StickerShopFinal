<?php

require_once __DIR__ . "/../config/database.php";

header("Content-Type: application/json; charset=UTF-8");

echo json_encode([
    "success" => true,
    "message" => "Conexion con MySQL exitosa",
    "database" => "StickerShopFinal"
]);
