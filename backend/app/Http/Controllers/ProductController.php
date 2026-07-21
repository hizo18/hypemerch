<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\Review;
use App\Models\ProductImage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Storage;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $query = Product::with(['reviews', 'images']);

        if ($search = $request->query('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('brand', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($category = $request->query('category')) {
            if ($category !== 'all') {
                $query->where('category', $category);
            }
        }

        if ($brand = $request->query('brand')) {
            if ($brand !== 'all') {
                $query->where('brand', $brand);
            }
        }

        if ($request->filled('min_price')) {
            $query->where('price', '>=', (int) $request->query('min_price'));
        }

        if ($request->filled('max_price')) {
            $query->where('price', '<=', (int) $request->query('max_price'));
        }

        if ($request->boolean('in_stock')) {
            $query->where('stock', '>', 0);
        }

        if ($request->query('badge') === 'new') {
            $query->where('badge', 'new');
        }

        if ($request->query('flash_sale')) {
            $query->whereNotNull('old_price');
        }

        $sort = $request->query('sort', 'recommended');
        match ($sort) {
            'low-high' => $query->orderBy('price'),
            'high-low' => $query->orderByDesc('price'),
            'rating' => $query->withAvg('reviews', 'rating')->orderByDesc('reviews_avg_rating'),
            default => $query->orderByDesc('badge')->orderBy('name'),
        };

        $products = $query->get()->map(fn ($p) => $this->formatProduct($p));

        return response()->json([
            'status' => 'success',
            'data' => $products,
        ]);
    }

    public function show(int $id)
    {
        $product = Product::with(['reviews', 'images'])->findOrFail($id);

        return response()->json([
            'status' => 'success',
            'data' => $this->formatProduct($product),
        ]);
    }

    public function store(Request $request)
    {
        $data = $this->validateProduct($request);
        $product = Product::create($data);

        if ($request->hasFile('images')) {
            $files = $request->file('images');
            $primaryIndex = (int) $request->input('primary_file_index', 0);
            
            foreach ($files as $index => $file) {
                $filename = time() . '_' . uniqid() . '.' . $file->getClientOriginalExtension();
                $file->storeAs('public/products', $filename);
                $path = '/storage/products/' . $filename;
                $isPrimary = ($index === $primaryIndex);
                
                $product->images()->create([
                    'image_path' => $path,
                    'is_primary' => $isPrimary
                ]);
            }
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Produk berhasil ditambahkan.',
            'data' => $this->formatProduct($product->load(['reviews', 'images'])),
        ], 201);
    }

    public function update(Request $request, int $id)
    {
        $product = Product::findOrFail($id);
        $data = $this->validateProduct($request, false);
        $product->update($data);

        // 1. Handle deleted images
        if ($request->filled('deleted_image_ids')) {
            $deletedIds = $request->input('deleted_image_ids');
            $imagesToDelete = $product->images()->whereIn('id', $deletedIds)->get();
            foreach ($imagesToDelete as $img) {
                $diskPath = str_replace('/storage/', 'public/', $img->image_path);
                Storage::delete($diskPath);
                $img->delete();
            }
        }

        // 2. Handle primary image updates among existing images
        if ($request->filled('primary_existing_id')) {
            $primaryExistingId = (int) $request->input('primary_existing_id');
            $product->images()->update(['is_primary' => false]);
            $product->images()->where('id', $primaryExistingId)->update(['is_primary' => true]);
        }

        // 3. Handle new uploaded images
        if ($request->hasFile('images')) {
            $files = $request->file('images');
            $primaryIndex = (int) $request->input('primary_file_index', -1);
            
            if ($primaryIndex !== -1) {
                $product->images()->update(['is_primary' => false]);
            }
            
            foreach ($files as $index => $file) {
                $filename = time() . '_' . uniqid() . '.' . $file->getClientOriginalExtension();
                $file->storeAs('public/products', $filename);
                $path = '/storage/products/' . $filename;
                $isPrimary = ($index === $primaryIndex);
                
                $product->images()->create([
                    'image_path' => $path,
                    'is_primary' => $isPrimary
                ]);
            }
        }

        // 4. Fallback check: if there is no primary image left, set the first one as primary
        if ($product->images()->count() > 0 && !$product->images()->where('is_primary', true)->exists()) {
            $firstImg = $product->images()->first();
            $firstImg->is_primary = true;
            $firstImg->save();
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Produk berhasil diperbarui.',
            'data' => $this->formatProduct($product->load(['reviews', 'images'])),
        ]);
    }

    public function destroy(int $id)
    {
        $product = Product::findOrFail($id);
        
        // Delete related images from disk
        foreach ($product->images as $img) {
            $diskPath = str_replace('/storage/', 'public/', $img->image_path);
            Storage::delete($diskPath);
        }
        
        $product->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Produk berhasil dihapus.',
        ]);
    }

    private function validateProduct(Request $request, bool $requireAll = true): array
    {
        $rules = [
            'brand' => ($requireAll ? 'required' : 'sometimes') . '|string|max:100',
            'name' => ($requireAll ? 'required' : 'sometimes') . '|string|max:255',
            'model' => 'nullable|string|max:100',
            'product_type' => 'nullable|string|max:100',
            'price' => ($requireAll ? 'required' : 'sometimes') . '|integer|min:0',
            'old_price' => 'nullable|integer|min:0',
            'badge' => 'nullable|string|max:20',
            'category' => ($requireAll ? 'required' : 'sometimes') . '|string|max:50',
            'color' => 'nullable|string|max:20',
            'icon' => 'nullable|string|max:20',
            'image_url' => 'nullable|string|max:255',
            'images' => 'nullable|array',
            'images.*' => 'image|max:2048',
            'primary_file_index' => 'nullable|integer',
            'primary_existing_id' => 'nullable|integer',
            'deleted_image_ids' => 'nullable|array',
            'deleted_image_ids.*' => 'integer',
            'material' => 'nullable|string|max:100',
            'fit' => 'nullable|string|max:100',
            'description' => 'nullable|string',
            'sizes' => 'nullable|array',
            'stock' => 'nullable|integer|min:0',
        ];

        $validated = Validator::make($request->all(), $rules)->validate();

        return [
            'brand' => $validated['brand'] ?? null,
            'name' => $validated['name'] ?? null,
            'model' => $validated['model'] ?? 'HM-NEW',
            'product_type' => $validated['product_type'] ?? $validated['productType'] ?? 'Streetwear',
            'price' => $validated['price'] ?? 0,
            'old_price' => $validated['old_price'] ?? $validated['oldPrice'] ?? null,
            'badge' => $validated['badge'] ?? null,
            'category' => $validated['category'] ?? 'tees',
            'color' => $validated['color'] ?? '#1a1a1a',
            'icon' => $validated['icon'] ?? '👕',
            'image_url' => $validated['image_url'] ?? $validated['imageUrl'] ?? '/images/products/default.jpg',
            'material' => $validated['material'] ?? '',
            'fit' => $validated['fit'] ?? '',
            'description' => $validated['description'] ?? '',
            'sizes' => $validated['sizes'] ?? ['M', 'L'],
            'stock' => $validated['stock'] ?? 10,
        ];
    }

    private function formatProduct(Product $product): array
    {
        // Get primary image or first image if images exist
        $imageUrl = $product->image_url;
        if ($product->images && $product->images->count() > 0) {
            $primaryImg = $product->images->firstWhere('is_primary', true) ?? $product->images->first();
            if ($primaryImg) {
                $imageUrl = $primaryImg->image_path;
            }
        }

        return [
            'id' => $product->id,
            'brand' => $product->brand,
            'name' => $product->name,
            'model' => $product->model,
            'productType' => $product->product_type,
            'price' => $product->price,
            'oldPrice' => $product->old_price,
            'badge' => $product->badge ?? '',
            'category' => $product->category,
            'color' => $product->color,
            'icon' => $product->icon,
            'imageUrl' => $imageUrl,
            'material' => $product->material,
            'fit' => $product->fit,
            'description' => $product->description,
            'sizes' => $product->sizes ?? [],
            'stock' => $product->stock,
            'images' => $product->images->map(fn ($img) => [
                'id' => $img->id,
                'productId' => $img->product_id,
                'imagePath' => $img->image_path,
                'isPrimary' => (bool) $img->is_primary,
            ])->values()->all(),
            'reviews' => $product->reviews->map(fn ($r) => [
                'id' => $r->id,
                'author' => $r->author,
                'rating' => $r->rating,
                'text' => $r->text,
                'date' => $r->review_date?->format('Y-m-d') ?? $r->created_at->format('Y-m-d'),
            ])->values()->all(),
        ];
    }
}
