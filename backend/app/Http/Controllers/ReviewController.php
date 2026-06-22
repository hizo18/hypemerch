<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\Review;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ReviewController extends Controller
{
    public function store(Request $request, int $productId)
    {
        $product = Product::findOrFail($productId);

        $validated = Validator::make($request->all(), [
            'author' => 'required|string|max:100',
            'rating' => 'required|integer|min:1|max:5',
            'text' => 'required|string|max:2000',
        ])->validate();

        $review = Review::create([
            'product_id' => $product->id,
            'user_id' => $request->user()?->id,
            'author' => $validated['author'],
            'rating' => $validated['rating'],
            'text' => $validated['text'],
            'review_date' => now()->toDateString(),
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Review berhasil diposting.',
            'data' => [
                'id' => $review->id,
                'author' => $review->author,
                'rating' => $review->rating,
                'text' => $review->text,
                'date' => $review->review_date->format('Y-m-d'),
            ],
        ], 201);
    }

    public function destroy(int $productId, int $reviewId)
    {
        $review = Review::where('product_id', $productId)->where('id', $reviewId)->firstOrFail();
        $review->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Review berhasil dihapus.',
        ]);
    }
}
