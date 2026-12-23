import { LoginScreen } from "@/components/login-screen";

export default function Page() {
  return (
    <LoginScreen
      headline="Saiba se vai sobrar antes de gastar."
      description="Seus gastos, parcelas e reserva num lugar só, no celular e no computador."
      redirectTo="/inicio"
    />
  );
}
