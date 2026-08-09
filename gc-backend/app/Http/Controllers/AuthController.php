<?php
namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class AuthController extends Controller
{
    public function registrar(Request $request)
    {
        $validacion = Validator::make($request->all(), [
            'name'   => 'required|string|max:100',
            'email'    => 'required|email|unique:users,email',
            'password' => 'required|string|min:8|confirmed',
            //'rol'      => 'nullable|in:administrador,supervisor',
        ]);

        if ($validacion->fails()) {
            return response()->json([
                'error'   => true,
                'mensaje' => 'Error de validación',
                'errores' => $validacion->errors(),
            ], 422);
        }

        $usuario = User::create([
            'name'   => $request->name,
            'email'    => $request->email,
            'password' => Hash::make($request->password),
            'rol'      => $request->rol ?? 'administrador',
        ]);

        $token = $usuario->createToken('auth_token')->plainTextToken;

        return response()->json([
            'error'   => false,
            'mensaje' => 'Usuario registrado exitosamente',
            'usuario' => $usuario,
            'token'   => $token,
        ], 201);
    }

    public function login(Request $request)
    {
        $validacion = Validator::make($request->all(), [
            'email'    => 'required|email',
            'password' => 'required|string',
        ]);

        if ($validacion->fails()) {
            return response()->json([
                'error'   => true,
                'mensaje' => 'Error de validación',
                'errores' => $validacion->errors(),
            ], 422);
        }

        // Buscamos el usuario por email
        $usuario = User::where('email', $request->email)->first();

        // Verificamos si existe y si la contraseña es correcta
        if (! $usuario || ! Hash::check($request->password, $usuario->password)) {
            return response()->json([
                'error'   => true,
                'mensaje' => 'Credenciales incorrectas',
            ], 401);
        }

        // Creamos el token de Sanctum
        $token = $usuario->createToken('auth_token')->plainTextToken;

        return response()->json([
            'error'   => false,
            'mensaje' => 'Login exitoso',
            'usuario' => $usuario,
            'token'   => $token,
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'error'   => false,
            'mensaje' => 'Sesión cerrada exitosamente',
        ]);
    }

    public function usuarioActual(Request $request)
    {
        return response()->json([
            'error'   => false,
            'usuario' => $request->user(),
        ]);
    }
}
