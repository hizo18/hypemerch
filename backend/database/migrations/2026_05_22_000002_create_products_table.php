<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->string('brand');
            $table->string('name');
            $table->string('model');
            $table->string('product_type');
            $table->unsignedInteger('price');
            $table->unsignedInteger('old_price')->nullable();
            $table->string('badge')->nullable();
            $table->string('category');
            $table->string('color')->default('#1a1a1a');
            $table->string('icon')->default('👕');
            $table->string('image_url');
            $table->string('material')->nullable();
            $table->string('fit')->nullable();
            $table->text('description');
            $table->json('sizes');
            $table->unsignedInteger('stock')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
