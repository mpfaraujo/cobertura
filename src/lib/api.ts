const API_URL = 'https://mpfaraujo.com.br/cobertura/api';

export class ApiClient {
  private static getHeaders(includeAuth: boolean = false): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    if (includeAuth) {
      const token = localStorage.getItem('token');
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }

    return headers;
  }

  static async post<T>(endpoint: string, data: any, authenticated: boolean = false): Promise<T> {
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: 'POST',
      headers: this.getHeaders(authenticated),
      body: JSON.stringify(data),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'Erro na requisição');
    }

    return result;
  }

  static async get<T>(endpoint: string, authenticated: boolean = false): Promise<T> {
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: 'GET',
      headers: this.getHeaders(authenticated),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'Erro na requisição');
    }

    return result;
  }

  static async getDezenasPorData<T>(data: string): Promise<T> {
    return this.get(`/bicho/${data}/dezenas`);
  }

  static async getBichoPorData<T>(data: string): Promise<T> {
    return this.get(`/bicho/${data}`);
  }

  static async put<T>(endpoint: string, data: any, authenticated: boolean = false): Promise<T> {
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: 'PUT',
      headers: this.getHeaders(authenticated),
      body: JSON.stringify(data),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'Erro na requisição');
    }

    return result;
  }
}
