export interface User {
  id: number;
  email: string;
}

export interface AuthResponse {
  status: string;
  message: string;
  data: {
    token: string;
    user: User;
  };
}

export interface Coverage {
  id: number;
  user_id: number;
  grupo_a: number[];
  fixos_a: number[];
  fixos_b: number[];
  jogos: number[][];
  created_at: string;
  updated_at: string;
}

export interface CoverageResponse {
  status: string;
  message: string;
  data: Coverage | Coverage[];
}

export interface ApiError {
  status: string;
  message: string;
}

export interface DezenasPorDataResponse {
  status: string;
  message: string;
  data: {
    data: string;
    total: number;
    dezenas: string[];
  };
}

export interface EntreamigosSemanaDia {
  data: string;
  dataConsulta?: string;
  dezenas: string[];
  total: number;
  tiposDisponiveis?: string[];
  tiposUsados?: string[];
}

export interface EntreamigosSelectedNumber {
  dezena: string;
  quantidade: number;
}

export interface EntreamigosGame {
  id: string;
  nome: string;
  dezenas: string[];
  criadoEm: string;
}

export interface BichoPremioResultado {
  premio: number;
  milhar: string;
  grupo: number;
}

export interface BichoResultadosPorDataResponse {
  status: string;
  message: string;
  data: {
    data: string;
    sorteios: Record<string, BichoPremioResultado[]>;
  };
}
