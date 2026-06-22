<?php

namespace App\Http\Controllers;

use App\Models\ChatSession;
use App\Models\Order;
use App\Models\Product;
use App\Models\Review;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function analytics()
    {
        $paidOrders = Order::where('status', '!=', 'Pending');
        $totalRevenue = (int) $paidOrders->sum('total');
        $orderCount = Order::count();
        $lowStockCount = Product::where('stock', '<=', 8)->count();
        $activeChatsCount = ChatSession::where('is_resolved', false)->count();
        $reviewCount = Review::count();

        $recentOrders = Order::with('items')
            ->orderByDesc('created_at')
            ->limit(5)
            ->get()
            ->map(fn ($o) => [
                'id' => $o->id,
                'total' => $o->total,
                'status' => $o->status,
                'date' => $o->order_date?->format('Y-m-d'),
            ]);

        return response()->json([
            'status' => 'success',
            'data' => [
                'totalRevenue' => $totalRevenue,
                'orderCount' => $orderCount,
                'paidOrderCount' => $paidOrders->count(),
                'lowStockCount' => $lowStockCount,
                'activeChatsCount' => $activeChatsCount,
                'reviewCount' => $reviewCount,
                'productCount' => Product::count(),
                'recentOrders' => $recentOrders,
            ],
        ]);
    }
}
