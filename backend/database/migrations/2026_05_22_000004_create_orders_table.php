<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('user_email');
            $table->unsignedInteger('subtotal');
            $table->unsignedInteger('discount_amount')->default(0);
            $table->string('coupon_code')->nullable();
            $table->unsignedInteger('shipping_cost')->default(0);
            $table->unsignedInteger('total');
            $table->string('courier_name');
            $table->string('courier_service');
            $table->unsignedInteger('courier_cost')->default(0);
            $table->string('courier_etd')->nullable();
            $table->string('payment_id');
            $table->string('payment_name');
            $table->text('shipping_address');
            $table->string('shipping_name');
            $table->string('shipping_phone');
            $table->enum('status', ['Pending', 'Paid', 'Shipped', 'Delivered'])->default('Pending');
            $table->date('order_date');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
