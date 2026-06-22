<?php

namespace Database\Seeders;

use App\Models\Product;
use App\Models\Review;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $path = database_path('seeders/data/products.json');
        if (!file_exists($path)) {
            return;
        }

        $products = json_decode(file_get_contents($path), true);

        foreach ($products as $p) {
            Product::updateOrCreate(
                ['id' => $p['id']],
                [
                    'brand' => $p['brand'],
                    'name' => $p['name'],
                    'model' => $p['model'],
                    'product_type' => $p['productType'],
                    'price' => $p['price'],
                    'old_price' => $p['oldPrice'] ?? null,
                    'badge' => $p['badge'] ?? null,
                    'category' => $p['category'],
                    'color' => $p['color'],
                    'icon' => $p['icon'],
                    'image_url' => $p['imageUrl'],
                    'material' => $p['material'],
                    'fit' => $p['fit'],
                    'description' => $p['description'],
                    'sizes' => $p['sizes'],
                    'stock' => $p['stock'],
                ]
            );

            if (!empty($p['reviews'])) {
                foreach ($p['reviews'] as $r) {
                    Review::updateOrCreate(
                        [
                            'product_id' => $p['id'],
                            'author' => $r['author'],
                            'text' => $r['text'],
                        ],
                        [
                            'rating' => $r['rating'],
                            'review_date' => $r['date'],
                        ]
                    );
                }
            }
        }
    }
}
