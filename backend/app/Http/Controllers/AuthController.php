<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\DB;
use App\Mail\SendOtpMail;
use Carbon\Carbon;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $validated = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:6',
            'phone' => 'nullable|string|max:30',
            'address' => 'nullable|string',
        ])->validate();

        $user = User::create([
            'name' => $validated['name'],
            'email' => strtolower($validated['email']),
            'password' => Hash::make($validated['password']),
            'phone' => $validated['phone'] ?? null,
            'address' => $validated['address'] ?? null,
            'is_admin' => str_contains(strtolower($validated['email']), 'admin'),
        ]);

        $token = $user->createToken('hypemerch-api')->plainTextToken;

        return response()->json([
            'status' => 'success',
            'message' => 'Registrasi berhasil.',
            'token' => $token,
            'user' => $this->formatUser($user),
        ], 201);
    }

    public function login(Request $request)
    {
        $validated = Validator::make($request->all(), [
            'email' => 'required|email',
            'password' => 'required|string',
        ])->validate();

        $user = User::where('email', strtolower($validated['email']))->first();

        if (!$user || !Hash::check($validated['password'], $user->password)) {
            return response()->json([
                'status' => 'error',
                'message' => 'Email atau password salah.',
            ], 401);
        }

        $token = $user->createToken('hypemerch-api')->plainTextToken;

        return response()->json([
            'status' => 'success',
            'message' => 'Login berhasil.',
            'token' => $token,
            'user' => $this->formatUser($user),
        ]);
    }

    public function profile(Request $request)
    {
        return response()->json([
            'status' => 'success',
            'user' => $this->formatUser($request->user()),
        ]);
    }

    public function updateProfile(Request $request)
    {
        $user = $request->user();

        $validated = Validator::make($request->all(), [
            'name' => 'sometimes|string|max:255',
            'phone' => 'nullable|string|max:30',
            'address' => 'nullable|string',
        ])->validate();

        $user->update($validated);

        return response()->json([
            'status' => 'success',
            'message' => 'Profil berhasil diperbarui.',
            'user' => $this->formatUser($user->fresh()),
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Logout berhasil.',
        ]);
    }

    public function forgotPassword(Request $request)
    {
        $validated = Validator::make($request->all(), [
            'email' => 'required|email',
        ])->validate();

        $user = User::where('email', strtolower($validated['email']))->first();

        if (!$user) {
            return response()->json([
                'status' => 'error',
                'message' => 'Email tidak terdaftar.',
            ], 404);
        }

        // Generate 6-digit OTP code
        $otp = (string) rand(100000, 999999);

        // Save OTP to password_resets table
        DB::table('password_resets')->updateOrInsert(
            ['email' => $user->email],
            [
                'token' => $otp,
                'created_at' => Carbon::now(),
            ]
        );

        try {
            Mail::to($user->email)->send(new SendOtpMail($otp));
        } catch (\Exception $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'Gagal mengirim email OTP: ' . $e->getMessage(),
            ], 500);
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Kode OTP telah dikirim ke email Anda.',
        ]);
    }

    public function resetPassword(Request $request)
    {
        $validated = Validator::make($request->all(), [
            'email' => 'required|email',
            'otp' => 'required|string|size:6',
            'password' => 'required|string|min:6|confirmed',
        ])->validate();

        $email = strtolower($validated['email']);
        $otp = $validated['otp'];

        // Get OTP from password_resets
        $resetRecord = DB::table('password_resets')->where('email', $email)->first();

        if (!$resetRecord || $resetRecord->token !== $otp) {
            return response()->json([
                'status' => 'error',
                'message' => 'Kode OTP salah atau tidak cocok.',
            ], 400);
        }

        // Check if OTP is expired (e.g. 15 minutes)
        if (Carbon::parse($resetRecord->created_at)->addMinutes(15)->isPast()) {
            return response()->json([
                'status' => 'error',
                'message' => 'Kode OTP telah kedaluwarsa.',
            ], 400);
        }

        // Reset password
        $user = User::where('email', $email)->first();
        if ($user) {
            $user->password = Hash::make($validated['password']);
            $user->save();
        }

        // Delete OTP record
        DB::table('password_resets')->where('email', $email)->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Password berhasil diubah. Silakan login kembali.',
        ]);
    }

    private function formatUser(User $user): array
    {
        return [
            'email' => $user->email,
            'name' => $user->name,
            'phone' => $user->phone,
            'address' => $user->address,
            'isAdmin' => (bool) $user->is_admin,
        ];
    }
}
