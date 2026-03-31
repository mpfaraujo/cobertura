export interface ResultadoLotofacil {
  numero: number;
  data: string;
  dezenas: string[];
  dezenasOrdemSorteio: string[];
}

export class LotofacilService {
  private static API_URL = 'https://servicebus2.caixa.gov.br/portaldeloterias/api/lotofacil';

  static async getUltimoResultado(): Promise<ResultadoLotofacil> {
    const response = await fetch(this.API_URL);
    
    if (!response.ok) {
      throw new Error('Erro ao buscar resultado da Lotofácil');
    }

    const data = await response.json();

    return {
      numero: data.numero,
      data: data.dataApuracao,
      dezenas: data.listaDezenas.map((d: string) => d.padStart(2, '0')),
      dezenasOrdemSorteio: data.listaDezenasSegundoSorteio?.map((d: string) => d.padStart(2, '0')) || [],
    };
  }

  static async getResultado(concurso: number): Promise<ResultadoLotofacil> {
    const response = await fetch(`${this.API_URL}/${concurso}`);
    
    if (!response.ok) {
      throw new Error('Erro ao buscar resultado da Lotofácil');
    }

    const data = await response.json();

    return {
      numero: data.numero,
      data: data.dataApuracao,
      dezenas: data.listaDezenas.map((d: string) => d.padStart(2, '0')),
      dezenasOrdemSorteio: data.listaDezenasSegundoSorteio?.map((d: string) => d.padStart(2, '0')) || [],
    };
  }

  static conferirJogo(jogo: number[], resultado: number[]): number {
    return jogo.filter(num => resultado.includes(num)).length;
  }
}