<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    use HasFactory;

    protected $fillable = [
        'brand', 'name', 'model', 'product_type', 'price', 'old_price', 'badge',
        'category', 'color', 'icon', 'image_url', 'material', 'fit', 'description',
        'sizes', 'stock',
    ];

    protected $casts = [
        'sizes' => 'array',
        'price' => 'integer',
        'old_price' => 'integer',
        'stock' => 'integer',
    ];

    public function reviews(): HasMany
    {
        return $this->hasMany(Review::class);
    }

    public function images(): HasMany
    {
        return $this->hasMany(ProductImage::class);
    }

    public function orderItems(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }
}
