import PageMeta from "@/components/common/HeadMeta/PageMeta";
import AuthLayout from "./AuthPageLayout";
import SignInForm from "../components/SignInForm";

export default function SignIn() {
  return (
    <>
      <PageMeta
        title="Iniciar Sesión | Mi Aplicación"
        description="Accede a tu cuenta para gestionar tus proyectos y tareas de manera eficiente"
      />
      <AuthLayout>
        <SignInForm />
      </AuthLayout>
    </>
  );
}