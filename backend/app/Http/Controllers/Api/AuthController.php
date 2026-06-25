<?php
namespace App\Http\Controllers\Api;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

class AuthController extends BaseController {
    public function register(Request $request) {
        $data = $request->validate([
            'name'     => 'required|string|max:255',
            'email'    => 'required|email|unique:users',
            'password' => 'required|min:6|confirmed',
            'role'     => 'in:student,instructor',
        ]);
        $user = User::create([
            'name'     => $data['name'],
            'email'    => $data['email'],
            'password' => Hash::make($data['password']),
            'role'     => $data['role'] ?? 'student',
        ]);
        $token = $user->createToken('auth_token')->plainTextToken;
        // Notify via Node service
        $this->sendNotification($user->id, 'welcome', 'Welcome to LearnSphere!', "Hi {$user->name}, your account is ready. Start learning today!", ['email' => $user->email]);
        return $this->ok(['user' => $user, 'token' => $token], 'Registered successfully', 201);
    }

    public function login(Request $request) {
        $data = $request->validate(['email' => 'required|email', 'password' => 'required']);
        if (!Auth::attempt(['email' => $data['email'], 'password' => $data['password']])) {
            return $this->fail('Invalid credentials', 401);
        }
        $user  = Auth::user();
        if (!$user->is_active) return $this->fail('Account is inactive', 403);
        $user->tokens()->delete();
        $token = $user->createToken('auth_token')->plainTextToken;
        return $this->ok(['user' => $user, 'token' => $token], 'Login successful');
    }

    public function logout(Request $request) {
        $request->user()->currentAccessToken()->delete();
        return $this->ok(null, 'Logged out');
    }

    public function me(Request $request) {
        $user = $request->user()->load('enrollments.course');
        $user->unread_notifications = $user->notifications()->where('is_read', false)->count();
        return $this->ok($user);
    }

    public function updateProfile(Request $request) {
        $user = $request->user();
        $data = $request->validate([
            'name'     => 'sometimes|string|max:255',
            'bio'      => 'nullable|string',
            'password' => 'nullable|min:6|confirmed',
        ]);
        if (!empty($data['password'])) {
            $data['password'] = Hash::make($data['password']);
        } else { unset($data['password']); }
        $user->update($data);
        return $this->ok($user, 'Profile updated');
    }
}
