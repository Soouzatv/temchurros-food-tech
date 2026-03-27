import { redirect } from "next/navigation";
import { LockKeyhole, ShieldCheck } from "lucide-react";

import { Logo } from "@/components/branding/logo";
import { Card, CardContent } from "@/components/ui/card";
import { AdminLoginForm } from "@/features/auth/components/admin-login-form";
import { getOptionalWorkspaceAdmin } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const admin = await getOptionalWorkspaceAdmin();

  if (admin) {
    redirect("/admin");
  }

  return (
    <div className="workspace-auth-layout min-h-screen px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto grid min-h-[calc(100vh-5rem)] max-w-6xl gap-8 lg:grid-cols-[minmax(0,1fr)_420px]">
        <section className="workspace-auth-panel hidden p-8 lg:flex lg:flex-col lg:justify-between lg:p-10">
          <div>
            <Logo />
            <div className="mt-10 max-w-3xl space-y-4">
              <p className="text-xs font-semibold tracking-[0.22em] text-muted-foreground uppercase">
                Acesso administrativo
              </p>
              <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground xl:text-[2.15rem]">
                O workspace da TemChurros agora segue a mesma organizacao visual das melhores operacoes SaaS.
              </h1>
              <p className="max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
                Entre para acompanhar pedidos, Pix, impressao, bridge local, entregas e toda a operacao da loja em uma unica interface.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="workspace-auth-feature border-border/60 shadow-none">
              <CardContent className="pt-6">
                <LockKeyhole className="size-5 text-indigo-500" />
                <p className="mt-4 font-heading text-xl font-semibold text-foreground">
                  Sessao protegida
                </p>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Autenticacao real com Supabase Auth e sessao administrativa validada no servidor.
                </p>
              </CardContent>
            </Card>
            <Card className="workspace-auth-feature border-border/60 shadow-none">
              <CardContent className="pt-6">
                <ShieldCheck className="size-5 text-sky-500" />
                <p className="mt-4 font-heading text-xl font-semibold text-foreground">
                  Acesso operacional
                </p>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Apenas perfis autorizados entram nas rotas internas de pedidos, cozinha, entregas e configuracoes.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="flex items-center justify-center">
          <div className="w-full max-w-[420px] space-y-6">
            <div className="text-center">
              <div className="mx-auto flex w-fit justify-center lg:hidden">
                <Logo />
              </div>
              <p className="mt-5 text-xs font-semibold tracking-[0.24em] text-muted-foreground uppercase">
                Login
              </p>
              <h2 className="mt-3 font-heading text-2xl font-semibold tracking-tight text-foreground">
                Entrar no painel da loja
              </h2>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                Use o admin bootstrap da store ou o usuario administrativo ja criado para a operacao.
              </p>
            </div>

            <div className="workspace-auth-box p-6 sm:p-7">
              <AdminLoginForm />
            </div>

            <div className="text-center text-sm leading-6 text-muted-foreground">
              O seed inicial usa <span className="font-medium text-foreground">admin@temchurros.com</span>. Se o acesso ainda nao existir, ele pode ser criado pelo fluxo administrativo do Supabase.
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
