<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Reset Password HypeMerch</title>
</head>
<body style="font-family: Arial, sans-serif; background-color: #07070a; color: #ffffff; padding: 40px 20px; margin: 0;">
    <div style="max-width: 500px; margin: 0 auto; background-color: #0c0c14; border: 1px border #1b1b2a; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);">
        <div style="background-color: #09090e; padding: 20px; text-align: center; border-b: 1px solid #1b1b2c;">
            <h1 style="color: #f59e0b; margin: 0; font-size: 24px; text-transform: uppercase; letter-spacing: 2px;">HypeMerch</h1>
            <p style="color: #a3a3a3; margin: 5px 0 0 0; font-size: 11px; font-family: monospace;">Streetwear, Elevated.</p>
        </div>
        <div style="padding: 30px; line-height: 1.6;">
            <h2 style="color: #ffffff; font-size: 18px; margin-top: 0;">Permintaan Reset Password</h2>
            <p style="color: #d4d4d8; font-size: 14px;">Halo,</p>
            <p style="color: #d4d4d8; font-size: 14px;">Kami menerima permintaan untuk mereset kata sandi akun HypeMerch Anda. Silakan gunakan kode OTP (One-Time Password) berikut untuk melanjutkan proses reset:</p>
            
            <div style="text-align: center; margin: 30px 0;">
                <span style="font-size: 32px; font-weight: bold; letter-spacing: 6px; color: #f59e0b; border: 2px dashed #f59e0b; padding: 12px 24px; border-radius: 8px; display: inline-block; background-color: rgba(245, 158, 11, 0.05); font-family: monospace;">
                    {{ $otp }}
                </span>
            </div>
            
            <p style="color: #a1a1aa; font-size: 12px;">* Kode OTP ini berlaku selama <strong>15 menit</strong>. Jika Anda tidak mengajukan permintaan ini, silakan abaikan email ini dengan aman.</p>
            
            <div style="border-top: 1px solid #1b1b2c; margin-top: 30px; padding-top: 20px; font-size: 11px; color: #71717a; text-align: center;">
                <p>Email ini dikirim secara otomatis oleh sistem HypeMerch.</p>
                <p>© 2026 HypeMerch. All rights reserved.</p>
            </div>
        </div>
    </div>
</body>
</html>
