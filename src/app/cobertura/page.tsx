'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AuthService } from '@/lib/auth';
import { ApiClient } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { LotofacilService } from '@/lib/lotofacil';
import { Label } from '@/components/ui/label';
import { LotteryBall } from '@/components/ui/lottery-ball';

const TODAS_DEZENAS = Array.from({ length: 25 }, (_, i) => i + 1);

export default function CoberturaPage() {
  const router = useRouter();
  const [step, setStep] = useState<'grupo' | 'fixos' | 'jogos'>('grupo');
  
  // Estado dos números
  const [grupoA, setGrupoA] = useState<number[]>([]);
  const [grupoB, setGrupoB] = useState<number[]>([]);
  const [fixosA, setFixosA] = useState<number[]>([]);
  const [fixosB, setFixosB] = useState<number[]>([]);
  const [jogos, setJogos] = useState<number[][]>([]);
  const [numeroConcurso, setNumeroConcurso] = useState<string>('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!AuthService.isAuthenticated()) {
      router.push('/');
    }
  }, [router]);

  const toggleGrupoA = (num: number) => {
    if (grupoA.includes(num)) {
      setGrupoA(grupoA.filter(n => n !== num));
    } else if (grupoA.length < 15) {
      setGrupoA([...grupoA, num].sort((a, b) => a - b));
    }
  };

  const avancarParaFixos = () => {
    if (grupoA.length !== 15) {
      setError('Selecione exatamente 15 números');
      return;
    }
    
    const grupoB = TODAS_DEZENAS.filter(n => !grupoA.includes(n));
    setGrupoB(grupoB);
    setError('');
    setStep('fixos');
  };

  const toggleFixoA = (num: number) => {
    if (fixosA.includes(num)) {
      setFixosA(fixosA.filter(n => n !== num));
    } else if (fixosA.length < 3) {
      setFixosA([...fixosA, num].sort((a, b) => a - b));
    }
  };

  const toggleFixoB = (num: number) => {
    if (fixosB.includes(num)) {
      setFixosB(fixosB.filter(n => n !== num));
    } else if (fixosB.length < 2) {
      setFixosB([...fixosB, num].sort((a, b) => a - b));
    }
  };

  const gerarJogos = () => {
    if (fixosA.length !== 3 || fixosB.length !== 2) {
      setError('Selecione 3 fixos do Grupo A e 2 fixos do Grupo B');
      return;
    }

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

    setJogos(novosJogos);
    setError('');
    setStep('jogos');
  };

  const salvarCobertura = async () => {
    setLoading(true);
    setError('');

    try {
      await ApiClient.post(
        '/coverages',
        { grupo_a: grupoA, fixos_a: fixosA, fixos_b: fixosB, jogos },
        true
      );

      alert('Cobertura salva com sucesso!');
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

const usarUltimoResultado = async () => {
  setLoading(true);
  setError('');

  try {
    const resultado = await LotofacilService.getUltimoResultado();
    const numerosInt = resultado.dezenas.map(n => parseInt(n));
    setGrupoA(numerosInt.sort((a, b) => a - b));
    
    alert(`Último resultado: Concurso ${resultado.numero} - ${resultado.data}`);
  } catch (err: any) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Gerar Cobertura</h1>
          <Button variant="outline" onClick={() => router.push('/dashboard')}>
            Voltar
          </Button>
        </div>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        {/* Etapa 1: Selecionar Grupo A */}
        {step === 'grupo' && (
          <Card>
            <CardHeader>
              <CardTitle>Selecione 15 números (Grupo A)</CardTitle>
              <p className="text-sm text-muted-foreground">
                Selecionados: {grupoA.length}/15
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
                <Button 
    variant="outline" 
    onClick={usarUltimoResultado} 
    disabled={loading}
    className="w-full"
  >
    {loading ? 'Carregando...' : 'Usar Último Resultado da Lotofácil'}
  </Button>
              <div className="grid grid-cols-5 gap-2">
{TODAS_DEZENAS.map(num => (
    <LotteryBall
      key={num}
      number={num}
      selected={grupoA.includes(num)}
      onClick={() => toggleGrupoA(num)}
    />
  ))}
              </div>
              <Button onClick={avancarParaFixos} className="w-full">
                Avançar
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Etapa 2: Selecionar Fixos */}
        {step === 'fixos' && (
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Selecione 3 fixos do Grupo A</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Selecionados: {fixosA.length}/3
                </p>
              </CardHeader>
              <CardContent>
<div className="grid grid-cols-5 gap-3">
  {grupoA.map(num => (
    <LotteryBall
      key={num}
      number={num}
      selected={fixosA.includes(num)}
      onClick={() => toggleFixoA(num)}
    />
  ))}
</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Selecione 2 fixos do Grupo B</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Selecionados: {fixosB.length}/2
                </p>
              </CardHeader>
              <CardContent>
<div className="grid grid-cols-5 gap-3">
  {grupoB.map(num => (
    <LotteryBall
      key={num}
      number={num}
      selected={fixosB.includes(num)}
      onClick={() => toggleFixoB(num)}
    />
  ))}
</div>
              </CardContent>
            </Card>

            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep('grupo')} className="flex-1">
                Voltar
              </Button>
              <Button onClick={gerarJogos} className="flex-1">
                Gerar Jogos
              </Button>
            </div>
          </div>
        )}

        {/* Etapa 3: Visualizar Jogos */}
        {step === 'jogos' && (
          <Card>
            <CardHeader>
              <CardTitle>Jogos Gerados</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {jogos.map((jogo, idx) => (
                <div key={idx} className="p-4 border rounded">
                  <p className="font-semibold mb-2">Jogo {idx + 1}:</p>
                  <p className="text-sm">
                    {jogo.map(n => n.toString().padStart(2, '0')).join(' - ')}
                  </p>
                </div>
              ))}

              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setStep('fixos')} className="flex-1">
                  Voltar
                </Button>
                <Button variant="outline" onClick={gerarJogos} className="flex-1">
                  Regenerar
                </Button>
                <Button onClick={salvarCobertura} disabled={loading} className="flex-1">
                  {loading ? 'Salvando...' : 'Salvar'}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}