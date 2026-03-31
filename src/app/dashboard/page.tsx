'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AuthService } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function Dashboard() {
  const [user, setUser] = useState<{ email: string } | null>(null);
  const router = useRouter();

  useEffect(() => {
    const currentUser = AuthService.getUser();
    
    if (!currentUser) {
      router.push('/');
      return;
    }

    setUser(currentUser);
  }, [router]);

  const handleLogout = () => {
    AuthService.logout();
    router.push('/');
  };

  if (!user) {
    return <div className="min-h-screen flex items-center justify-center">Carregando...</div>;
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-7xl mx-auto space-y-4">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <Button variant="outline" onClick={handleLogout}>
            Sair
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Bem-vindo!</CardTitle>
            <CardDescription>Email: {user.email}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button onClick={() => router.push('/cobertura')} className="w-full">
              Gerar Nova Cobertura
            </Button>
            <Button onClick={() => router.push('/historico')} variant="outline" className="w-full">
              Ver Histórico
            </Button>
            <Button onClick={() => router.push('/entreamigos')} variant="outline" className="w-full">
              Entreamigos
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
