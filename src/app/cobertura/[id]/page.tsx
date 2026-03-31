'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { AuthService } from '@/lib/auth';
import { ApiClient } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Coverage, CoverageResponse } from '@/types';
import { LotofacilService, ResultadoLotofacil } from '@/lib/lotofacil';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function CoberturaDetalhesPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [coverage, setCoverage] = useState<Coverage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [conferindo, setConferindo] = useState(false);
const [resultadoConferencia, setResultadoConferencia] = useState<{
  concurso: number;
  data: string;
  acertos: number[];
} | null>(null);
const [numeroConcurso, setNumeroConcurso] = useState<string>('');

  useEffect(() => {
    if (!AuthService.isAuthenticated()) {
      router.push('/');
      return;
    }

    carregarCobertura();
  }, [router, id]);

  const carregarCobertura = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await ApiClient.get<CoverageResponse>(`/coverages/${id}`, true);
      setCoverage(response.data as Coverage);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const regenerarJogos = () => {
    if (!coverage) return;

    const grupoA = coverage.grupo_a;
    const grupoB = Array.from({ length: 25 }, (_, i) => i + 1).filter(n => !grupoA.includes(n));
    const fixosA = coverage.fixos_a;
    const fixosB = coverage.fixos_b;

    // Números não-fixos
    const naoFixosA = grupoA.filter(n => !fixosA.includes(n));
    const naoFixosB = grupoB.filter(n => !fixosB.includes(n));

    // Embaralha e divide
    const shuffledA = [...naoFixosA].sort(() => Math.random() - 0.5);
    const shuffledB = [...naoFixosB].sort(() => Math.random() - 0.5);

    const A1 = shuffledA.slice(0, 6);
    const A2 = shuffledA.slice(6, 12);
    const B1 = shuffledB.slice(0, 4);
    const B2 = shuffledB.slice(4, 8);

    // Gera os 4 jogos
    const novosJogos = [
      [...A1, ...fixosA, ...fixosB, ...B1].sort((a, b) => a - b),
      [...A1, ...fixosA, ...fixosB, ...B2].sort((a, b) => a - b),
      [...A2, ...fixosA, ...fixosB, ...B1].sort((a, b) => a - b),
      [...A2, ...fixosA, ...fixosB, ...B2].sort((a, b) => a - b),
    ];

    setCoverage({ ...coverage, jogos: novosJogos });
  };

  const salvarAlteracoes = async () => {
    if (!coverage) return;

    setSalvando(true);
    setError('');

    try {
      await ApiClient.put(
        `/coverages/${id}`,
        {
          grupo_a: coverage.grupo_a,
          fixos_a: coverage.fixos_a,
          fixos_b: coverage.fixos_b,
          jogos: coverage.jogos,
        },
        true
      );

      alert('Cobertura atualizada com sucesso!');
      router.push('/historico');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSalvando(false);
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

  if (error || !coverage) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card>
          <CardContent className="p-8">
            <p className="text-red-500">{error || 'Cobertura não encontrada'}</p>
            <Button onClick={() => router.push('/historico')} className="mt-4">
              Voltar
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

const conferirCobertura = async () => {
  if (!coverage) return;

  setConferindo(true);
  setError('');

  // Validação básica ANTES do try
  if (numeroConcurso) {
    const numero = parseInt(numeroConcurso);
    
    if (isNaN(numero) || numero <= 0) {
      alert('Digite um número válido de concurso');
      setConferindo(false);
      return; // PARA AQUI
    }
  }

  try {
    // Busca o último resultado primeiro
    const ultimoResultado = await LotofacilService.getUltimoResultado();
    
    // Validação de concurso futuro
    if (numeroConcurso) {
      const numero = parseInt(numeroConcurso);
      
      if (numero > ultimoResultado.numero) {
        alert(`Concurso ${numero} ainda não existe. O último sorteio foi o ${ultimoResultado.numero}`);
        setConferindo(false);
        return; // PARA AQUI - não entra no catch
      }
    }

    // Busca o resultado correto
    const resultado = numeroConcurso 
      ? await LotofacilService.getResultado(parseInt(numeroConcurso))
      : ultimoResultado;
      
    const numerosResultado = resultado.dezenas.map(n => parseInt(n));

    const acertos = coverage.jogos.map(jogo => 
      LotofacilService.conferirJogo(jogo, numerosResultado)
    );

    setResultadoConferencia({
      concurso: resultado.numero,
      data: resultado.data,
      acertos,
    });
  } catch (err: any) {
    alert('Erro ao conferir: Concurso não encontrado');
  } finally {
    setConferindo(false);
  }
};

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Cobertura #{coverage.id}</h1>
          <Button variant="outline" onClick={() => router.push('/historico')}>
            Voltar
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Informações</CardTitle>
            <p className="text-sm text-muted-foreground">
              Criada em: {formatarData(coverage.created_at)}
            </p>
            {coverage.updated_at !== coverage.created_at && (
              <p className="text-sm text-muted-foreground">
                Atualizada em: {formatarData(coverage.updated_at)}
              </p>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="font-semibold mb-2">Grupo A (15 números):</p>
              <p className="text-sm">
                {coverage.grupo_a.map(n => n.toString().padStart(2, '0')).join(' - ')}
              </p>
            </div>

            <div>
              <p className="font-semibold mb-2">Fixos do Grupo A:</p>
              <p className="text-sm">
                {coverage.fixos_a.map(n => n.toString().padStart(2, '0')).join(' - ')}
              </p>
            </div>

            <div>
              <p className="font-semibold mb-2">Fixos do Grupo B:</p>
              <p className="text-sm">
                {coverage.fixos_b.map(n => n.toString().padStart(2, '0')).join(' - ')}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Jogos Gerados</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {coverage.jogos.map((jogo, idx) => (
              <div key={idx} className="p-4 border rounded">
                <p className="font-semibold mb-2">Jogo {idx + 1}:</p>
                <p className="text-sm">
                  {jogo.map(n => n.toString().padStart(2, '0')).join(' - ')}
                </p>
              </div>
            ))}
<div className="border rounded-lg p-4 space-y-3">
  <div className="space-y-2">
    <Label htmlFor="concurso">Número do Concurso (deixe vazio para o último)</Label>
<Input
  id="concurso"
  type="number"
  placeholder="Ex: 3200"
  value={numeroConcurso}
  onChange={(e) => setNumeroConcurso(e.target.value)}
  min="1"
  step="1"
/>
  </div>
  <Button 
    variant="secondary" 
    onClick={conferirCobertura} 
    disabled={conferindo}
    className="w-full"
  >
    {conferindo ? 'Conferindo...' : numeroConcurso ? `Conferir com Concurso ${numeroConcurso}` : 'Conferir com Último Resultado'}
  </Button>
</div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={regenerarJogos} className="flex-1">
                Regerar Jogos
              </Button>
              <Button onClick={salvarAlteracoes} disabled={salvando} className="flex-1">
                {salvando ? 'Salvando...' : 'Salvar Alterações'}
              </Button>
            </div>
          </CardContent>
        </Card>
        {resultadoConferencia && (
  <Card>
    <CardHeader>
      <CardTitle>Resultado da Conferência</CardTitle>
      <p className="text-sm text-muted-foreground">
        Concurso {resultadoConferencia.concurso} - {resultadoConferencia.data}
      </p>
    </CardHeader>
    <CardContent className="space-y-2">
      {resultadoConferencia.acertos.map((acertos, idx) => {
        const isPremio = acertos >= 11;
        return (
          <div 
            key={idx} 
            className={`p-4 border rounded ${isPremio ? 'bg-green-50 border-green-500' : ''}`}
          >
            <p className="font-semibold">
              Jogo {idx + 1}: {acertos} acertos
              {acertos === 15 && ' 🎉 15 PONTOS!'}
              {acertos === 14 && ' ⭐ 14 pontos!'}
              {acertos === 13 && ' ✨ 13 pontos!'}
              {acertos === 12 && ' ✓ 12 pontos'}
              {acertos === 11 && ' ✓ 11 pontos'}
            </p>
          </div>
        );
      })}
      
      {!resultadoConferencia.acertos.some(a => a >= 11) && (
        <p className="text-sm text-muted-foreground text-center mt-4">
          Nenhum jogo premiado neste concurso.
        </p>
      )}
    </CardContent>
  </Card>
)}
      </div>
    </div>
  );
}