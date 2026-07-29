<?php
// Log PHP errors outside the public web root instead of inside public_html
$logDir = dirname(__DIR__) . '/php-logs';
if (!is_dir($logDir)) {
    @mkdir($logDir, 0750, true);
}
ini_set('log_errors', '1');
ini_set('display_errors', '0');
ini_set('error_log', $logDir . '/php-error.log');

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $name = htmlspecialchars(trim($_POST["name"] ?? ''));
    $email = filter_var($_POST["email"] ?? '', FILTER_SANITIZE_EMAIL);
    $subject = htmlspecialchars(trim($_POST["subject"] ?? ''));
    $message = htmlspecialchars(trim($_POST["message"] ?? ''));
    if (empty($name) || empty($email) || empty($subject) || empty($message)) {
        echo "All fields are required.";
        exit;
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        echo "Invalid email format.";
        exit;
    }

    $to = "info@kceeconstructionltd.com";
    $headers = "From: $email\r\n" .
               "Reply-To: $email\r\n" .
               "Content-Type: text/plain; charset=UTF-8\r\n";

    $body = "Name: $name\nEmail: $email\nSubject: $subject\nMessage: \n$message";

    if (mail($to, $subject, $body, $headers)) {
        echo "Your message has been sent successfully.";
    } else {
        echo "Error sending message. Please try again later.";
    }
} else {
    echo "Invalid request method.";
}
