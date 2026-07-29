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
    $email = filter_var(trim($_POST["email"] ?? ''), FILTER_SANITIZE_EMAIL);
    
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        echo "Invalid email address.";
        exit;
    }

    $to = "info@kceeconstructionltd.com";
    $subject = "New Subscription Request";
    $message = "A new user has subscribed with the email: " . $email;
    $headers = "From: no-reply@kceeconstructionltd.com\r\n" .
               "Reply-To: " . $email . "\r\n" .
               "Content-Type: text/plain; charset=UTF-8\r\n";
    
    if (mail($to, $subject, $message, $headers)) {
        echo "Thank you for subscribing!";
    } else {
        echo "Failed to send email. Please try again later.";
    }
} else {
    http_response_code(405);
    echo "Method Not Allowed";
}
?>
