export type ToolStatus = "Disponível" | "Indisponível" | "Em conserto";
export type OrderStatus = "Por preparar" | "À espera de recolha" | "Atrasado" | "Previsto para hoje";
export type LockerStatus = "Livre" | "Ocupado" | "A aguardar recolha" | "Avariado";

export interface Tool {
  id: string;
  name: string;
  category: string;
  status: ToolStatus;
  locker: string;
  description: string;
  maintenance: string;
}

export interface Order {
  id: string;
  client: string;
  phone: string;
  tool: string;
  locker: string;
  date: string;
  time: string;
  status: OrderStatus;
}

export interface Locker {
  id: string;
  status: LockerStatus;
  tool?: string;
  order?: string;
}

export interface ActivityItem {
  time: string;
  person: string;
  action: string;
  area: string;
}

export interface Conversation {
  id: string;
  name: string;
  message: string;
  time: string;
  unread: number;
  phone: string;
  email: string;
  delays: number;
  sent: string[];
}
