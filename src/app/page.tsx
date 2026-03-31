'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ApiClient } from '@/lib/api';
import { AuthService } from '@/lib/auth';
import { AuthResponse } from '@/types';

export default function Home() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setIsAuthenticated(AuthService.isAuthenticated());
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/register';
      const response = await ApiClient.post<AuthResponse>(endpoint, { email, password });

      AuthService.setToken(response.data.token);
      AuthService.setUser(response.data.user);
      setIsAuthenticated(true);

      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Erro ao processar requisição');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(34,197,94,0.18),_transparent_28%),radial-gradient(circle_at_top_right,_rgba(234,179,8,0.18),_transparent_30%),linear-gradient(180deg,_#f7f7f2_0%,_#ffffff_45%,_#f1f5f9_100%)] p-4 text-slate-900">
      <div className="mx-auto flex min-h-screen max-w-7xl items-center">
        <div className="grid w-full gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <section className="space-y-6 rounded-[2rem] border border-slate-200/70 bg-white/80 p-8 shadow-[0_20px_80px_rgba(15,23,42,0.08)] backdrop-blur md:p-10">
            <div className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1 text-sm font-medium text-emerald-800">
              Cobertura + Entreamigos
            </div>

            <div className="space-y-4">
              <h1 className="max-w-3xl text-4xl font-semibold tracking-tight md:text-6xl">
                Uma home para entrar direto no que importa.
              </h1>
              <p className="max-w-2xl text-base leading-7 text-slate-600 md:text-lg">
                Gere coberturas, consulte o histórico e monte a tabela semanal do Entreamigos
                usando as dezenas diárias já expostas pela API.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Card className="border-slate-200 bg-slate-50/80 shadow-none">
                <CardHeader>
                  <CardTitle>Cobertura</CardTitle>
                  <CardDescription>
                    Gere combinações, salve coberturas e consulte o histórico autenticado.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button className="w-full" onClick={() => router.push(isAuthenticated ? '/dashboard' : '/')}>
                    {isAuthenticated ? 'Abrir Painel' : 'Entrar para usar'}
                  </Button>
                  <Button variant="outline" className="w-full" onClick={() => router.push('/historico')}>
                    Ver Histórico
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-amber-200 bg-amber-50/80 shadow-none">
                <CardHeader>
                  <CardTitle>Entreamigos</CardTitle>
                  <CardDescription>
                    Monte a tabela semanal com as dezenas dos 5 primeiros prêmios, dia por dia.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button className="w-full bg-amber-500 text-white hover:bg-amber-600" onClick={() => router.push('/entreamigos')}>
                    Abrir Entreamigos
                  </Button>
                  <p className="text-sm leading-6 text-slate-600">
                    Consome o endpoint diário existente e organiza a semana no frontend.
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-3 text-sm text-slate-600 md:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
                Login e registro na mesma tela.
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
                Entrada rápida para Cobertura e Entreamigos.
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
                Semana montada no Next sem subir PHP novo.
              </div>
            </div>
          </section>

          <Card className="border-slate-200 bg-white/90 shadow-[0_20px_80px_rgba(15,23,42,0.08)] backdrop-blur">
            <CardHeader>
              <CardTitle>{isLogin ? 'Login' : 'Registro'}</CardTitle>
              <CardDescription>
                {isLogin ? 'Entre para usar a área de cobertura.' : 'Crie sua conta para salvar coberturas.'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Senha</Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                </div>
                {error && <p className="text-sm text-red-500">{error}</p>}
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? 'Processando...' : isLogin ? 'Entrar' : 'Registrar'}
                </Button>
              </form>

              <div className="mt-4 text-center text-sm">
                <button
                  type="button"
                  onClick={() => setIsLogin(!isLogin)}
                  className="text-primary hover:underline"
                >
                  {isLogin ? 'Não tem conta? Registre-se' : 'Já tem conta? Faça login'}
                </button>
              </div>

              {isAuthenticated ? (
                <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                  Sessão ativa detectada. Você pode entrar direto no
                  {' '}
                  <button className="font-medium underline" onClick={() => router.push('/dashboard')} type="button">
                    painel
                  </button>
                  {' '}
                  ou abrir a
                  {' '}
                  <button className="font-medium underline" onClick={() => router.push('/entreamigos/semana')} type="button">
                    tabela semanal
                  </button>
                  .
                </div>
              ) : null}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
