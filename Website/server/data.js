export const tools = [
  {
    id: 'FER-018',
    name: 'Furadeira elétrica',
    category: 'Perfuração',
    status: 'Indisponível',
    locker: 'B-04',
    description: 'Furadeira de impacto Black+Decker 400 W, mandril de 10 mm e velocidade variável.',
    maintenance: 'Inspeção concluída a 14/10/2025. Escovas e cabo em bom estado.',
  },
  {
    id: 'FER-024',
    name: 'Rebarbadora angular',
    category: 'Corte',
    status: 'Disponível',
    locker: 'A-07',
    description: 'Rebarbadora de 900 W, disco de 125 mm e proteção regulável.',
    maintenance: 'Disco substituído a 02/10/2025.',
  },
  {
    id: 'FER-031',
    name: 'Martelo demolidor',
    category: 'Demolição',
    status: 'Disponível',
    locker: 'C-02',
    description: 'Martelo SDS Max de 1 500 W com pega antivibração.',
    maintenance: 'Lubrificação prevista para novembro.',
  },
  {
    id: 'FER-039',
    name: 'Serra tico-tico',
    category: 'Corte',
    status: 'Em conserto',
    locker: 'Oficina',
    description: 'Serra elétrica de 400 W, corte máximo de 65 mm em madeira.',
    maintenance: 'A aguardar substituição da base guia.',
  },
  {
    id: 'FER-042',
    name: 'Lixadora orbital',
    category: 'Acabamento',
    status: 'Disponível',
    locker: 'A-03',
    description: 'Lixadora compacta de 240 W com aspiração integrada.',
    maintenance: 'Sem intervenções pendentes.',
  },
  {
    id: 'FER-047',
    name: 'Berbequim sem fios',
    category: 'Perfuração',
    status: 'Indisponível',
    locker: 'B-08',
    description: 'Berbequim 18 V com duas baterias e mala de transporte.',
    maintenance: 'Baterias testadas a 21/10/2025.',
  },
]

export const orders = [
  { id: 'PED-1048', client: 'Marta Oliveira', phone: '912 440 182', tool: 'Rebarbadora angular', locker: 'A-07', date: 'Hoje', time: '09:30', status: 'Por preparar' },
  { id: 'PED-1046', client: 'Rui Carvalho', phone: '934 782 051', tool: 'Martelo demolidor', locker: 'C-02', date: 'Hoje', time: '11:00', status: 'Por preparar' },
  { id: 'PED-1041', client: 'Inês Costa', phone: '961 335 909', tool: 'Furadeira elétrica', locker: 'B-04', date: 'Hoje', time: '14:30', status: 'À espera de recolha' },
  { id: 'PED-1037', client: 'Tiago Santos', phone: '918 604 233', tool: 'Berbequim sem fios', locker: 'B-08', date: 'Ontem', time: '18:00', status: 'Atrasado' },
  { id: 'PED-1050', client: 'Ana Martins', phone: '965 117 820', tool: 'Lixadora orbital', locker: 'A-03', date: 'Hoje', time: '16:00', status: 'Previsto para hoje' },
]

export const lockers = [
  { id: 'A-01', status: 'Livre' },
  { id: 'A-02', status: 'Livre' },
  { id: 'A-03', status: 'Ocupado', tool: 'Lixadora orbital', order: 'PED-1050' },
  { id: 'A-04', status: 'Livre' },
  { id: 'A-05', status: 'Avariado' },
  { id: 'A-06', status: 'Livre' },
  { id: 'A-07', status: 'A aguardar recolha', tool: 'Rebarbadora angular', order: 'PED-1048' },
  { id: 'A-08', status: 'Livre' },
  { id: 'B-01', status: 'Livre' },
  { id: 'B-02', status: 'Ocupado', tool: 'Serra circular', order: 'PED-1038' },
  { id: 'B-03', status: 'Livre' },
  { id: 'B-04', status: 'Ocupado', tool: 'Furadeira elétrica', order: 'PED-1041' },
  { id: 'B-05', status: 'Livre' },
  { id: 'B-06', status: 'Livre' },
  { id: 'B-07', status: 'Avariado' },
  { id: 'B-08', status: 'Ocupado', tool: 'Berbequim sem fios', order: 'PED-1037' },
  { id: 'C-01', status: 'Livre' },
  { id: 'C-02', status: 'A aguardar recolha', tool: 'Martelo demolidor', order: 'PED-1046' },
  { id: 'C-03', status: 'Livre' },
  { id: 'C-04', status: 'Livre' },
]

export const activity = [
  { time: 'Hoje, 10:42', person: 'Pedro Silva', action: 'alterou o estado de PED-1048 para “Por preparar”', area: 'Pedidos' },
  { time: 'Hoje, 10:18', person: 'Mafalda Rocha', action: 'adicionou uma nota de manutenção em FER-039', area: 'Ferramentas' },
  { time: 'Hoje, 09:54', person: 'Pedro Silva', action: 'associou o cacifo A-07 ao pedido PED-1048', area: 'Cacifos' },
  { time: 'Hoje, 09:12', person: 'Sistema', action: 'assinalou PED-1037 como atrasado', area: 'Pedidos' },
  { time: 'Ontem, 18:34', person: 'Joana Lopes', action: 'confirmou a receção de FER-018', area: 'Ferramentas' },
  { time: 'Ontem, 17:08', person: 'Pedro Silva', action: 'respondeu a Marta Oliveira', area: 'Mensagens' },
]

export const conversations = [
  { id: 'marta-oliveira', name: 'Marta Oliveira', message: 'Posso levantar a ferramenta mais cedo?', time: '10:36', unread: 2, phone: '912 440 182', email: 'marta.oliveira@email.pt', delays: 0, sent: [] },
  { id: 'tiago-santos', name: 'Tiago Santos', message: 'A devolução será feita ainda hoje.', time: '09:18', unread: 1, phone: '918 604 233', email: 'tiago.santos@email.pt', delays: 2, sent: [] },
  { id: 'ines-costa', name: 'Inês Costa', message: 'Obrigada pela confirmação.', time: 'Ontem', unread: 0, phone: '961 335 909', email: 'ines.costa@email.pt', delays: 0, sent: [] },
  { id: 'rui-carvalho', name: 'Rui Carvalho', message: 'Qual é o número do cacifo?', time: 'Ontem', unread: 0, phone: '934 782 051', email: 'rui.carvalho@email.pt', delays: 1, sent: [] },
]
