// Endereço da API definido em Aplicacao/.env (EXPO_PUBLIC_API_URL).
// No telemóvel, "localhost" é o próprio telemóvel: tem de ser o IP do PC na rede local.
const apiUrl = process.env.EXPO_PUBLIC_API_URL;

export async function apiRequest(path, { method = 'GET', body, token } = {}) {
  if (!apiUrl) {
    throw new Error('EXPO_PUBLIC_API_URL não está definido no .env da aplicação');
  }

  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${apiUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.message || `Erro ${response.status} ao contactar a API`);
  }
  return data;
}

export function checkApiHealth() {
  return apiRequest('/health');
}
