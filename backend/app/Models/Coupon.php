<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Coupon extends Model
{
    use HasFactory;

    protected $fillable = [
        'code', 'description', 'discount_type', 'discount_value', 'min_purchase',
        'max_discount', 'is_active', 'expires_at', 'usage_limit', 'used_count',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'expires_at' => 'date',
        'discount_value' => 'integer',
        'min_purchase' => 'integer',
        'max_discount' => 'integer',
        'usage_limit' => 'integer',
        'used_count' => 'integer',
    ];
}
