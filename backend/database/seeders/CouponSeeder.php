<?php

namespace Database\Seeders;

use App\Models\Coupon;
use Illuminate\Database\Seeder;

class CouponSeeder extends Seeder
{
    public function run(): void
    {
        $path = database_path('seeders/data/coupons.json');
        if (!file_exists($path)) {
            return;
        }

        $coupons = json_decode(file_get_contents($path), true);
        foreach ($coupons as $c) {
            Coupon::updateOrCreate(
                ['code' => strtoupper($c['code'])],
                [
                    'description' => $c['description'],
                    'discount_type' => $c['discountType'],
                    'discount_value' => $c['discountValue'],
                    'min_purchase' => $c['minPurchase'],
                    'max_discount' => $c['maxDiscount'] ?? null,
                    'is_active' => $c['isActive'],
                    'expires_at' => $c['expiresAt'] ?? null,
                    'usage_limit' => $c['usageLimit'] ?? null,
                    'used_count' => $c['usedCount'] ?? 0,
                ]
            );
        }
    }
}
