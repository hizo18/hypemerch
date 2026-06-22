<?php

namespace App\Http\Controllers;

use App\Models\ChatMessage;
use App\Models\ChatSession;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ChatController extends Controller
{
    public function mySession(Request $request)
    {
        $user = $request->user();
        $session = ChatSession::with('messages')
            ->where('email', $user->email)
            ->first();

        if (!$session) {
            $session = ChatSession::create([
                'user_id' => $user->id,
                'email' => $user->email,
                'name' => $user->name,
                'is_resolved' => false,
                'last_updated' => now(),
            ]);
            $session->load('messages');
        }

        return response()->json([
            'status' => 'success',
            'data' => $this->formatSession($session),
        ]);
    }

    public function sendMessage(Request $request)
    {
        $user = $request->user();

        $validated = Validator::make($request->all(), [
            'text' => 'required|string|max:2000',
        ])->validate();

        $session = ChatSession::firstOrCreate(
            ['email' => $user->email],
            [
                'user_id' => $user->id,
                'name' => $user->name,
                'is_resolved' => false,
            ]
        );

        $message = ChatMessage::create([
            'chat_session_id' => $session->id,
            'sender' => 'user',
            'text' => $validated['text'],
        ]);

        $session->update(['last_updated' => now(), 'is_resolved' => false]);

        // Chatbot Smart Response Simulator
        $text = $validated['text'];
        $lowerText = strtolower($text);
        $botText = null;

        if (str_contains($lowerText, 'ongkir') || str_contains($lowerText, 'gratis')) {
            $botText = "📦 INFO ONGKIR: HypeMerch menyediakan FREE ONGKIR otomatis untuk pembelanjaan minimal Rp 500.000 ke seluruh wilayah Indonesia! Di bawah itu, tarif disesuaikan dengan JNE/J&T reguler Yogyakarta.";
        } elseif (str_contains($lowerText, 'ori') || str_contains($lowerText, 'asli') || str_contains($lowerText, 'authentic')) {
            $botText = "💯 ORI JAMINAN: Seluruh produk premium HypeMerch (Oversized, Acid wash) didesain langsung oleh desainer lokal kami. Sedangkan produk brand kurasi (Palace, Stussy, Kith) dijamin 100% Autentik original bergaransi uang kembali penuh jika terbukti palsu.";
        } elseif (str_contains($lowerText, 'tukar') || str_contains($lowerText, 'retur') || str_contains($lowerText, 'refund')) {
            $botText = "🔄 KEBIJAKAN PENUKARAN: Anda diperkenankan menukar ukuran (size) terpesan maksimal 3 hari sejak barang sampai ke alamat Anda. Syarat utama: Tag label barcode utuh, belum dicuci, dan belum pernah dipakai harian.";
        } elseif (str_contains($lowerText, 'size') || str_contains($lowerText, 'ukuran') || str_contains($lowerText, 'bagan')) {
            $botText = "📏 PETUNJUK SIZING: Seluruh produk atasan (Tees, Hoodie) kami menerapkan standar BOX OVERSIZED FIT (lebar dada lebih lapang dengan pundak jatuh kustom). Kami sarankan untuk checkout mengikuti ukuran kaos harian yang biasa Anda beli.";
        }

        if ($botText) {
            ChatMessage::create([
                'chat_session_id' => $session->id,
                'sender' => 'system',
                'text' => $botText,
            ]);
            $session->update(['last_updated' => now()]);
        }

        return response()->json([
            'status' => 'success',
            'data' => $this->formatMessage($message),
        ], 201);
    }

    public function adminIndex()
    {
        $sessions = ChatSession::with('messages')
            ->orderByDesc('last_updated')
            ->get()
            ->map(fn ($s) => $this->formatSession($s));

        return response()->json([
            'status' => 'success',
            'data' => $sessions,
        ]);
    }

    public function adminReply(Request $request, int $sessionId)
    {
        $validated = Validator::make($request->all(), [
            'text' => 'required|string|max:2000',
        ])->validate();

        $session = ChatSession::findOrFail($sessionId);

        $message = ChatMessage::create([
            'chat_session_id' => $session->id,
            'sender' => 'admin',
            'text' => $validated['text'],
        ]);

        $session->update(['last_updated' => now()]);

        return response()->json([
            'status' => 'success',
            'data' => $this->formatMessage($message),
        ], 201);
    }

    public function adminResolve(int $sessionId)
    {
        $session = ChatSession::findOrFail($sessionId);
        $session->update(['is_resolved' => true, 'last_updated' => now()]);

        return response()->json([
            'status' => 'success',
            'message' => 'Sesi chat ditandai selesai.',
            'data' => $this->formatSession($session->load('messages')),
        ]);
    }

    private function formatSession(ChatSession $session): array
    {
        return [
            'id' => $session->id,
            'email' => $session->email,
            'name' => $session->name,
            'isResolved' => $session->is_resolved,
            'lastUpdated' => $session->last_updated?->toISOString() ?? $session->updated_at->toISOString(),
            'messages' => $session->messages->map(fn ($m) => $this->formatMessage($m))->values()->all(),
        ];
    }

    private function formatMessage(ChatMessage $message): array
    {
        return [
            'id' => (string) $message->id,
            'email' => $message->relationLoaded('session') ? $message->session->email : '',
            'sender' => $message->sender,
            'text' => $message->text,
            'date' => $message->created_at->toISOString(),
        ];
    }
}
