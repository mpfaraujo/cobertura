'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AuthService } from '@/lib/auth';
import { ApiClient } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Coverage, CoverageResponse } from '@/types';

export default function HistoricoPage() {
  const router = useRouter();
  const [coverages, setCoverages] = useState<Coverage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [period, setPeriod] = useState<'all' | '1m' | '2m' | '3m'>('all');

  useEffect(() => {
    if (!AuthService.isAuthenticated()) {
      router.push('/');
      return;
    }

    carregarCoberturas();
  }, [router, period]);

  const carregarCoberturas = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await ApiClient.get<CoverageResponse>(
        `/coverages?period=${period}`,
        true
      );

      setCoverages(Array.isArray(response.data) ? response.data : [response.data]);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatarData = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        Carregando...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-7xl mx-auto space-y-4">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Histórico de Coberturas</h1>
          <Button variant="outline" onClick={() => router.push('/dashboard')}>
            Voltar
          </Button>
        </div>

        {/* Filtros */}
        <div className="flex gap-2">
          <Button
            variant={period === 'all' ? 'default' : 'outline'}
            onClick={() => setPeriod('all')}
          >
            Todas
          </Button>
          <Button
            variant={period === '1m' ? 'default' : 'outline'}
            onClick={() => setPeriod('1m')}
          >
            Último mês
          </Button>
          <Button
            variant={period === '2m' ? 'default' : 'outline'}
            onClick={() => setPeriod('2m')}
          >
            2 meses
          </Button>
          <Button
            variant={period === '3m' ? 'default' : 'outline'}
            onClick={() => setPeriod('3m')}
          >
            3 meses
          </Button>
        </div>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        {/* Lista de Coberturas */}
        {coverages.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center text-muted-foreground">
              Nenhuma cobertura encontrada
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {coverages.map((cov) => (
              <Card key={cov.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle>Cobertura #{cov.id}</CardTitle>
                      <p className="text-sm text-muted-foreground">
                        Criada em: {formatarData(cov.created_at)}
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => router.push(`/cobertura/${cov.id}`)}
                    >
                      Ver Detalhes
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div>
                    <p className="text-sm font-semibold">Grupo A:</p>
                    <p className="text-sm text-muted-foreground">
                      {cov.grupo_a.map(n => n.toString().padStart(2, '0')).join(', ')}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Fixos:</p>
                    <p className="text-sm text-muted-foreground">
                      A: {cov.fixos_a.map(n => n.toString().padStart(2, '0')).join(', ')} | 
                      B: {cov.fixos_b.map(n => n.toString().padStart(2, '0')).join(', ')}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Jogos gerados: {cov.jogos.length}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}