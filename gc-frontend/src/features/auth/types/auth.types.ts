
// export interface LoginResponse {
//   error: boolean;
//   mensaje: string;
//   usuario: User;
//   token: string;
// }


// export interface User {
//   id: number;
//   name: string;
//   email: string;
//   email_verified_at: string | null;
//   created_at: string;
//   updated_at: string;
//   rol?: 'Administrador' | 'Usuario'; 
// }



// export interface LoginFormData {
//   email: string;
//   password: string;
//   rememberMe: boolean;
// }
export interface User {
  id: number;
  name: string;
  email: string;
  email_verified_at: string | null;
  created_at: string;
  updated_at: string;
  rol?: "administrador" | "usuario";
}

export interface LoginFormData {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface ForgotPasswordFormData {
  email: string;
}
