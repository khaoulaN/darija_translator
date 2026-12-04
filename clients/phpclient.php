<?php
const BASE_URL = "http://localhost:8080/translatorservice-1.0-SNAPSHOT/api/translator";

function translate(string $text, string $username, string $password): string
{
    $ch = curl_init(BASE_URL . "/translate");
    curl_setopt_array($ch, [
        CURLOPT_POST           => true,
        CURLOPT_POSTFIELDS     => json_encode(["text" => $text], JSON_UNESCAPED_UNICODE),
        CURLOPT_HTTPHEADER     => ["Content-Type: application/json"],
        CURLOPT_HTTPAUTH       => CURLAUTH_BASIC,
        CURLOPT_USERPWD        => "$username:$password",
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT        => 60,
    ]);

    $body = curl_exec($ch);
    if ($body === false) {
        throw new RuntimeException("Cannot reach the server: " . curl_error($ch));
    }
    $status = curl_getinfo($ch, CURLINFO_HTTP_CODE);

    if ($status === 401 || $status === 403) {
        throw new RuntimeException("Wrong username or password.");
    }

    $data = json_decode($body, true);
    if ($status < 200 || $status >= 300) {
        throw new RuntimeException($data["error"] ?? "Server error $status");
    }
    return $data["translation"];
}

echo "Username: ";
$username = trim(fgets(STDIN));
echo "Password: ";
$password = trim(fgets(STDIN));
echo "Text: ";
$text = trim(fgets(STDIN));

try {
    echo translate($text, $username, $password) . PHP_EOL;
} catch (RuntimeException $e) {
    echo "Error: " . $e->getMessage() . PHP_EOL;
}