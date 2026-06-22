<?php

namespace App\Http\Controllers;

use App\Models\Coupon;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Services\CouponService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class OrderController extends Controller
{
    public function __construct(private CouponService $couponService)
    {
    }

    public function index(Request $request)
    {
        $user = $request->user();
        $query = Order::with('items')->orderByDesc('created_at');

        if (!$user->is_admin) {
            $query->where('user_email', $user->email);
        }

        return response()->json([
            'status' => 'success',
            'data' => $query->get()->map(fn ($o) => $this->formatOrder($o)),
        ]);
    }

    public function store(Request $request)
    {
        $validated = Validator::make($request->all(), [
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|integer|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.selected_size' => 'required|string',
            'shipping_name' => 'required|string',
            'shipping_phone' => 'required|string',
            'shipping_address' => 'required|string',
            'courier_name' => 'required|string',
            'courier_service' => 'required|string',
            'courier_cost' => 'required|integer|min:0',
            'courier_etd' => 'nullable|string',
            'payment_id' => 'required|string',
            'payment_name' => 'required|string',
            'coupon_code' => 'nullable|string',
            'status' => 'nullable|in:Pending,Paid,Shipped,Delivered',
        ])->validate();

        $user = $request->user();

        return DB::transaction(function () use ($validated, $user) {
            $subtotal = 0;
            $lineItems = [];

            foreach ($validated['items'] as $item) {
                $product = Product::findOrFail($item['product_id']);
                if ($product->stock < $item['quantity']) {
                    return response()->json([
                        'status' => 'error',
                        'message' => "Stok {$product->name} tidak mencukupi.",
                    ], 422);
                }
                $lineTotal = $product->price * $item['quantity'];
                $subtotal += $lineTotal;
                $lineItems[] = [
                    'product' => $product,
                    'quantity' => $item['quantity'],
                    'selected_size' => $item['selected_size'],
                    'price' => $product->price,
                ];
            }

            $discountAmount = 0;
            $couponCode = null;
            $shippingCost = (int) $validated['courier_cost'];

            if (!empty($validated['coupon_code'])) {
                $couponResult = $this->couponService->validate($validated['coupon_code'], $subtotal);
                if (!$couponResult['valid']) {
                    return response()->json([
                        'status' => 'error',
                        'message' => $couponResult['message'],
                    ], 422);
                }
                $discountAmount = $couponResult['discount_amount'];
                $couponCode = $this->couponService->normalizeCode($validated['coupon_code']);
                if ($couponResult['free_shipping_override']) {
                    $shippingCost = 0;
                }
                if (isset($couponResult['coupon'])) {
                    $couponResult['coupon']->increment('used_count');
                }
            }

            $afterDiscount = max(0, $subtotal - $discountAmount);
            if ($afterDiscount >= 500000 && empty($validated['coupon_code'])) {
                $shippingCost = 0;
            }

            $total = $afterDiscount + $shippingCost;
            $orderId = 'HYPE-' . random_int(100000, 999999);

            $order = Order::create([
                'id' => $orderId,
                'user_id' => $user->id,
                'user_email' => $user->email,
                'subtotal' => $subtotal,
                'discount_amount' => $discountAmount,
                'coupon_code' => $couponCode,
                'shipping_cost' => $shippingCost,
                'total' => $total,
                'courier_name' => $validated['courier_name'],
                'courier_service' => $validated['courier_service'],
                'courier_cost' => $shippingCost,
                'courier_etd' => $validated['courier_etd'] ?? null,
                'payment_id' => $validated['payment_id'],
                'payment_name' => $validated['payment_name'],
                'shipping_address' => $validated['shipping_address'],
                'shipping_name' => $validated['shipping_name'],
                'shipping_phone' => $validated['shipping_phone'],
                'status' => $validated['status'] ?? 'Pending',
                'order_date' => now()->toDateString(),
            ]);

            foreach ($lineItems as $li) {
                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $li['product']->id,
                    'name' => $li['product']->name,
                    'quantity' => $li['quantity'],
                    'selected_size' => $li['selected_size'],
                    'price' => $li['price'],
                ]);
                $li['product']->decrement('stock', $li['quantity']);
            }

            return response()->json([
                'status' => 'success',
                'message' => 'Pesanan berhasil dibuat.',
                'data' => $this->formatOrder($order->load('items')),
            ], 201);
        });
    }

    public function updateStatus(Request $request, string $id)
    {
        $validated = Validator::make($request->all(), [
            'status' => 'required|in:Pending,Paid,Shipped,Delivered',
        ])->validate();

        $order = Order::findOrFail($id);
        $order->update(['status' => $validated['status']]);

        return response()->json([
            'status' => 'success',
            'message' => 'Status pesanan diperbarui.',
            'data' => $this->formatOrder($order->load('items')),
        ]);
    }

    private function formatOrder(Order $order): array
    {
        return [
            'id' => $order->id,
            'userEmail' => $order->user_email,
            'items' => $order->items->map(fn ($i) => [
                'productId' => $i->product_id,
                'name' => $i->name,
                'quantity' => $i->quantity,
                'selectedSize' => $i->selected_size,
                'price' => $i->price,
            ])->values()->all(),
            'subtotal' => $order->subtotal,
            'discountAmount' => $order->discount_amount,
            'couponCode' => $order->coupon_code,
            'shippingCost' => $order->shipping_cost,
            'total' => $order->total,
            'courier' => [
                'name' => $order->courier_name,
                'service' => $order->courier_service,
                'cost' => $order->courier_cost,
                'etd' => $order->courier_etd,
            ],
            'paymentMethod' => [
                'id' => $order->payment_id,
                'name' => $order->payment_name,
            ],
            'shippingAddress' => $order->shipping_address,
            'shippingName' => $order->shipping_name,
            'shippingPhone' => $order->shipping_phone,
            'status' => $order->status,
            'date' => $order->order_date?->format('Y-m-d'),
        ];
    }
}
