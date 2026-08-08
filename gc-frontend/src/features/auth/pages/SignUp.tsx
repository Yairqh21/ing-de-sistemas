import PageMeta from "@/components/common/HeadMeta/PageMeta";
import AuthLayout from "./AuthPageLayout";
import SignUpForm from "../components/SignUpForm";

export default function SignUp() {
  return (
    <>
      <PageMeta
        title="Crear Cuenta | Mi Aplicación"
        description="Regístrate gratis y comienza a gestionar tus proyectos y tareas de manera eficiente"

      />
      <AuthLayout>
        <SignUpForm />
      </AuthLayout>
    </>
  );
}