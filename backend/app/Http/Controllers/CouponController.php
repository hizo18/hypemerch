<?php

namespace App\Http\Controllers;

use App\Models\Coupon;
use App\Services\CouponService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class CouponController extends Controller
{
    public function __construct(private CouponService $couponService)
    {
    }

    public function index()
    {
        $coupons = Coupon::orderBy('code')->get()->map(fn ($c) => $this->formatCoupon($c));

        return response()->json([
            'status' => 'success',
            'data' => $coupons,
        ]);
    }

    public function active()
    {
        $coupons = Coupon::where('is_active', true)->orderBy('code')->get()
            ->map(fn ($c) => $this->formatCoupon($c));

        return response()->json([
            'status' => 'success',
            'data' => $coupons,
        ]);
    }

    public function validateCode(Request $request)
    {
        $validated = Validator::make($request->all(), [
            'code' => 'required|string',
            'subtotal' => 'required|integer|min:0',
        ])->validate();

        $result = $this->couponService->validate($validated['code'], $validated['subtotal']);

        $payload = [
            'valid' => $result['valid'],
            'message' => $result['message'],
            'discountAmount' => $result['discount_amount'],
            'freeShippingOverride' => $result['free_shipping_override'],
        ];

        if (isset($result['coupon'])) {
            $payload['coupon'] = $this->formatCoupon($result['coupon']);
        }

        return response()->json([
            'status' => $result['valid'] ? 'success' : 'error',
            'data' => $payload,
        ], $result['valid'] ? 200 : 422);
    }

    public function store(Request $request)
    {
        $data = $this->validateCoupon($request);
        $coupon = Coupon::create($data);

        return response()->json([
            'status' => 'success',
            'message' => 'Kupon berhasil ditambahkan.',
            'data' => $this->formatCoupon($coupon),
        ], 201);
    }

    public function update(Request $request, int $id)
    {
        $coupon = Coupon::findOrFail($id);
        $data = $this->validateCoupon($request, false);
        $coupon->update($data);

        return response()->json([
            'status' => 'success',
            'message' => 'Kupon berhasil diperbarui.',
            'data' => $this->formatCoupon($coupon),
        ]);
    }

    public function destroy(int $id)
    {
        $coupon = Coupon::findOrFail($id);
        $coupon->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Kupon berhasil dihapus.',
        ]);
    }

    private function validateCoupon(Request $request, bool $requireAll = true): array
    {
        $validated = Validator::make($request->all(), [
            'code' => ($requireAll ? 'required' : 'sometimes') . '|string|max:50',
            'description' => ($requireAll ? 'required' : 'sometimes') . '|string',
            'discount_type' => ($requireAll ? 'required' : 'sometimes') . '|in:percent,fixed,free_shipping',
            'discount_value' => 'nullable|integer|min:0',
            'min_purchase' => 'nullable|integer|min:0',
            'max_discount' => 'nullable|integer|min:0',
            'is_active' => 'nullable|boolean',
            'expires_at' => 'nullable|date',
            'usage_limit' => 'nullable|integer|min:0',
            'used_count' => 'nullable|integer|min:0',
        ])->validate();

        $code = $this->couponService->normalizeCode($validated['code'] ?? $request->input('code', ''));

        return [
            'code' => $code,
            'description' => $validated['description'] ?? '',
            'discount_type' => $validated['discount_type'] ?? $validated['discountType'] ?? 'percent',
            'discount_value' => $validated['discount_value'] ?? $validated['discountValue'] ?? 0,
            'min_purchase' => $validated['min_purchase'] ?? $validated['minPurchase'] ?? 0,
            'max_discount' => $validated['max_discount'] ?? $validated['maxDiscount'] ?? null,
            'is_active' => $validated['is_active'] ?? $validated['isActive'] ?? true,
            'expires_at' => $validated['expires_at'] ?? $validated['expiresAt'] ?? null,
            'usage_limit' => $validated['usage_limit'] ?? $validated['usageLimit'] ?? null,
            'used_count' => $validated['used_count'] ?? $validated['usedCount'] ?? 0,
        ];
    }

    private function formatCoupon(Coupon $coupon): array
    {
        return [
            'id' => (string) $coupon->id,
            'code' => $coupon->code,
            'description' => $coupon->description,
            'discountType' => $coupon->discount_type,
            'discountValue' => $coupon->discount_value,
            'minPurchase' => $coupon->min_purchase,
            'maxDiscount' => $coupon->max_discount,
            'isActive' => $coupon->is_active,
            'expiresAt' => $coupon->expires_at?->format('Y-m-d'),
            'usageLimit' => $coupon->usage_limit,
            'usedCount' => $coupon->used_count,
        ];
    }
}
