<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Order extends Model
{
    use HasFactory;

    protected $keyType = 'string';

    public $incrementing = false;

    protected $fillable = [
        'id', 'user_id', 'user_email', 'subtotal', 'discount_amount', 'coupon_code',
        'shipping_cost', 'total', 'courier_name', 'courier_service', 'courier_cost',
        'courier_etd', 'payment_id', 'payment_name', 'shipping_address', 'shipping_name',
        'shipping_phone', 'status', 'order_date',
    ];

    protected $casts = [
        'subtotal' => 'integer',
        'discount_amount' => 'integer',
        'shipping_cost' => 'integer',
        'total' => 'integer',
        'courier_cost' => 'integer',
        'order_date' => 'date',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }
}
