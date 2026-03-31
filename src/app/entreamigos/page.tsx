'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function EntreamigosPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="mx-auto max-w-6xl space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">Entreamigos</h1>
            <p className="text-sm text-muted-foreground">
              Área do jogo do bicho para tabela semanal e conferência do seu jogo.
            </p>
          </div>
          <Button variant="outline" onClick={() => router.push('/')} className="w-full sm:w-auto">
            Voltar
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Tabela Semanal</CardTitle>
              <CardDescription>
                Veja as dezenas extraídas por dia na semana atual.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full" onClick={() => router.push('/entreamigos/semana')}>
                Abrir Tabela
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Montar e Conferir</CardTitle>
              <CardDescription>
                Monte o jogo em uma tela e confira os acertos em outra, com foco em mobile.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full" onClick={() => router.push('/entreamigos/jogo')}>
                Abrir Jogo
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
