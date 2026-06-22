<?php

namespace App\Services;

use App\Models\Coupon;

class CouponService
{
    public function normalizeCode(string $code): string
    {
        return strtoupper(preg_replace('/\s+/', '', trim($code)));
    }

    public function validate(string $code, int $subtotal): array
    {
        $normalized = $this->normalizeCode($code);
        if ($normalized === '') {
            return $this->fail('Masukkan kode kupon.');
        }

        $coupon = Coupon::where('code', $normalized)->first();
        if (!$coupon) {
            return $this->fail('Kode kupon tidak ditemukan.');
        }
        if (!$coupon->is_active) {
            return $this->fail('Kupon tidak aktif.');
        }
        if ($coupon->expires_at && $coupon->expires_at->isPast()) {
            return $this->fail('Kupon sudah kedaluwarsa.');
        }
        if ($coupon->usage_limit !== null && $coupon->used_count >= $coupon->usage_limit) {
            return $this->fail('Kuota penggunaan kupon habis.');
        }
        if ($subtotal < $coupon->min_purchase) {
            return $this->fail('Minimal belanja Rp ' . number_format($coupon->min_purchase, 0, ',', '.') . ' untuk kupon ini.');
        }

        if ($coupon->discount_type === 'free_shipping') {
            return [
                'valid' => true,
                'message' => 'Kupon gratis ongkir berhasil diterapkan!',
                'discount_amount' => 0,
                'free_shipping_override' => true,
                'coupon' => $coupon,
            ];
        }

        $discountAmount = 0;
        if ($coupon->discount_type === 'percent') {
            $discountAmount = (int) round($subtotal * ($coupon->discount_value / 100));
            if ($coupon->max_discount !== null) {
                $discountAmount = min($discountAmount, $coupon->max_discount);
            }
        } elseif ($coupon->discount_type === 'fixed') {
            $discountAmount = min($coupon->discount_value, $subtotal);
        }

        return [
            'valid' => true,
            'message' => 'Kupon diterapkan! Hemat Rp ' . number_format($discountAmount, 0, ',', '.') . '.',
            'discount_amount' => $discountAmount,
            'free_shipping_override' => false,
            'coupon' => $coupon,
        ];
    }

    private function fail(string $message): array
    {
        return [
            'valid' => false,
            'message' => $message,
            'discount_amount' => 0,
            'free_shipping_override' => false,
        ];
    }
}
