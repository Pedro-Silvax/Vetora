import { useCallback, useEffect, useMemo, useState } from "react";
import type { ActivityItem, Conversation, Locker, Order, Tool, ToolStatus } from "./data";

type Section = "Dashboard" | "Ferramentas" | "Pedidos" | "Cacifos" | "Mensagens" | "Registo de Atividade";

const nav: { label: Section; icon: string }[] = [
  { label: "Dashboard", icon: "grid" },
  { label: "Ferramentas", icon: "tool" },
  { label: "Pedidos", icon: "clipboard" },
  { label: "Cacifos", icon: "locker" },
  { label: "Mensagens", icon: "message" },
  { label: "Registo de Atividade", icon: "history" },
];

async function restRequest<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!response.ok) {
    throw new Error(`Erro HTTP ${response.status} em ${url}`);
  }
  return response.json() as Promise<T>;
}

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const paths: Record<string, React.ReactNode> = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    tool: <><path d="M14.7 6.3a4 4 0 0 0-5-5L12 3.6 8.4 7.2 6.1 4.9a4 4 0 0 0 5 5L19 17.8a1.7 1.7 0 0 1-2.4 2.4l-7.9-7.9" /></>,
    clipboard: <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4V2h6v2M9 10h6M9 14h6" /></>,
    locker: <><rect x="4" y="2" width="16" height="20" rx="2" /><path d="M4 12h16M15 7h1M15 17h1" /></>,
    message: <><path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" /><path d="M8 10h8M8 14h5" /></>,
    history: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5M12 7v5l3 2" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    close: <path d="M6 6l12 12M18 6 6 18" />,
    arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
    check: <path d="m5 12 4 4L19 6" />,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
    send: <path d="m22 2-7 20-4-9-9-4zM22 2 11 13" />,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    logout: <><path d="M10 17l5-5-5-5M15 12H3M21 3v18h-6" /></>,
  };
  return <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] ?? paths.grid}</svg>;
}

function Logo() {
  return <img className="logo" src="/assets/e6eaa.png" alt="Vetora" />;
}

function Sidebar({ section, unreadCount, onNavigate, onLogout }: { section: Section; unreadCount: number; onNavigate: (s: Section) => void; onLogout: () => void }) {
  return <aside className="sidebar">
    <div className="brand"><Logo /><span>GESTÃO</span></div>
    <nav>
      {nav.map((item) => <button key={item.label} className={section === item.label ? "active" : ""} onClick={() => onNavigate(item.label)}><Icon name={item.icon} /><span>{item.label}</span>{item.label === "Mensagens" && unreadCount > 0 && <b className="nav-badge">{unreadCount}</b>}</button>)}
    </nav>
    <div className="sidebar-user">
      <div className="avatar">PS</div>
      <div><strong>Pedro Silva</strong><span>Funcionário · turno ativo</span></div>
      <button className="icon-button" aria-label="Terminar sessão" onClick={onLogout}><Icon name="logout" size={18} /></button>
    </div>
    <p className="trace"><span /> Sessão rastreada desde as 08:02</p>
  </aside>;
}

function Header({ section, onMenu }: { section: Section; onMenu: () => void }) {
  return <header className="topbar">
    <button className="mobile-menu" onClick={onMenu} aria-label="Abrir menu"><span /><span /><span /></button>
    <div><span className="eyebrow">PAINEL DE GESTÃO</span><h1>{section}</h1></div>
    <div className="top-actions">
      <label className="global-search"><Icon name="search" size={18} /><input placeholder="Pesquisar em toda a plataforma" /></label>
      <button className="icon-button notification"><Icon name="bell" /><i /></button>
      <div className="avatar">PS</div>
    </div>
  </header>;
}

function PageIntro({ title, description, action }: { title: string; description: string; action?: React.ReactNode }) {
  return <div className="page-intro"><div><span className="eyebrow">VETORA · OPERAÇÕES</span><h2>{title}</h2><p>{description}</p></div>{action}</div>;
}

function Status({ children }: { children: string }) {
  const cls = children.toLowerCase().replaceAll(" ", "-").replaceAll("à", "a");
  return <span className={`status status-${cls}`}><i />{children}</span>;
}

function Dashboard({ activity, orders, navigate }: { activity: ActivityItem[]; orders: Order[]; navigate: (s: Section, filter?: string) => void }) {
  const toPrepare = orders.filter((o) => o.status === "Por preparar").length;
  const toReceive = orders.filter((o) => o.status === "Previsto para hoje").length;
  const awaitingPickup = orders.filter((o) => o.status === "À espera de recolha").length;
  const overdue = orders.filter((o) => o.status === "Atrasado").length;
  const kpis = [
    { value: toPrepare, label: "Para preparar", detail: `${toPrepare} para hoje`, tone: "orange", filter: "Por preparar" },
    { value: toReceive + awaitingPickup, label: "Para receber", detail: `${overdue} com atraso`, tone: "wine", filter: "Previsto para hoje" },
    { value: awaitingPickup, label: "Por levantar", detail: "Prontos no cacifo", tone: "cream", filter: "À espera de recolha" },
    { value: overdue, label: "Atrasadas", detail: "+1 desde ontem", tone: "alert", filter: "Atrasado" },
  ];
  const chart = [9, 13, 8, 16, 12, 19, 14];
  return <>
    <PageIntro title="Bom dia, Pedro." description="Aqui está o ponto de situação das operações de hoje, 28 de outubro." action={<button className="primary" onClick={() => navigate("Pedidos")}><span>Ver todos os pedidos</span><Icon name="arrow" size={18} /></button>} />
    <div className="kpi-grid">{kpis.map((k) => <button className={`kpi ${k.tone}`} key={k.label} onClick={() => navigate("Pedidos", k.filter)}><div><span>{k.label}</span><strong>{String(k.value).padStart(2, "0")}</strong></div><p>{k.detail}<Icon name="chevron" size={16} /></p></button>)}</div>
    <div className="dashboard-grid">
      <section className="panel chart-panel">
        <div className="panel-title"><div><h3>Movimento semanal</h3><p>Pedidos preparados e recebidos</p></div><select><option>Últimos 7 dias</option></select></div>
        <div className="chart">
          <div className="axis"><span>20</span><span>15</span><span>10</span><span>5</span><span>0</span></div>
          <div className="bars">{chart.map((v, i) => <div className="bar-col" key={i}><div className="bar" style={{ height: `${v * 8}px` }}><i style={{ height: `${Math.max(v - 5, 2) * 5}px` }} /></div><span>{["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"][i]}</span></div>)}</div>
        </div>
        <div className="legend"><span><i className="orange-dot" /> Preparados</span><span><i className="wine-dot" /> Recebidos</span></div>
      </section>
      <section className="panel urgent">
        <div className="panel-title"><div><h3>Ações urgentes</h3><p>Requerem atenção imediata</p></div><b>3</b></div>
        {[
          ["PED-1037", "Devolução em atraso", "Tiago Santos · Berbequim sem fios", "Atrasado"],
          ["PED-1048", "Preparar antes das 11:00", "Marta Oliveira · Rebarbadora", "Por preparar"],
          ["A-05", "Cacifo com avaria", "Indisponível desde as 08:46", "Avariado"],
        ].map((a) => <button className="urgent-row" key={a[0]} onClick={() => navigate(a[0].startsWith("A-") ? "Cacifos" : "Pedidos")}><span className="urgent-icon">!</span><div><b>{a[1]}</b><small>{a[2]}</small></div><Status>{a[3]}</Status><Icon name="chevron" size={16} /></button>)}
      </section>
    </div>
    <section className="panel recent">
      <div className="panel-title"><div><h3>Atividade recente</h3><p>Últimas alterações da equipa</p></div><button className="text-button" onClick={() => navigate("Registo de Atividade")}>Ver registo completo <Icon name="arrow" size={16} /></button></div>
      {activity.slice(0, 4).map((a, i) => <div className="activity-row" key={a.time + a.person + i}><div className="activity-avatar">{a.person.split(" ").map(x => x[0]).join("").slice(0, 2)}</div><p><b>{a.person}</b> {a.action}<small>{a.time} · {a.area}</small></p></div>)}
    </section>
  </>;
}

function ToolDrawer({ tool, onClose, onUpdate }: { tool: Tool; onClose: () => void; onUpdate: (id: string, payload: { status?: ToolStatus; note?: string }) => Promise<void> }) {
  const [status, setStatus] = useState<ToolStatus>(tool.status);
  const [note, setNote] = useState("");

  const handleStatusChange = (nextStatus: ToolStatus) => {
    setStatus(nextStatus);
    void onUpdate(tool.id, { status: nextStatus });
  };

  const handleSaveNote = async () => {
    if (!note.trim()) return;
    await onUpdate(tool.id, { note });
    setNote("");
  };

  return <div className="drawer-backdrop" onMouseDown={onClose}><aside className="drawer" onMouseDown={(e) => e.stopPropagation()}>
    <div className="drawer-head"><div><span className="eyebrow">{tool.id}</span><h2>{tool.name}</h2></div><button className="icon-button" onClick={onClose}><Icon name="close" /></button></div>
    <div className="tool-hero"><img src="/assets/918f2.png" alt="" /><Status>{status}</Status></div>
    <div className="drawer-section"><h3>Descrição técnica</h3><p>{tool.description}</p><div className="detail-grid"><span>Categoria<b>{tool.category}</b></span><span>Cacifo atual<b>{tool.locker}</b></span></div></div>
    <div className="drawer-section"><h3>Alterar estado</h3><select value={status} onChange={(e) => handleStatusChange(e.target.value as ToolStatus)}><option>Disponível</option><option>Indisponível</option><option>Em conserto</option></select></div>
    <div className="drawer-section"><h3>Manutenção</h3><p>{tool.maintenance}</p><textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Adicionar nota interna..." /><button className="primary full" disabled={!note.trim()} onClick={() => void handleSaveNote()}>Guardar nota</button></div>
    <div className="drawer-section timeline"><h3>Histórico</h3><p><i />28/10/2025 · Estado consultado por Pedro Silva</p><p><i />14/10/2025 · Inspeção de segurança concluída</p><p><i />02/10/2025 · Ferramenta recebida no cacifo B-04</p></div>
  </aside></div>;
}

function Tools({ tools, onUpdateTool }: { tools: Tool[]; onUpdateTool: (id: string, payload: { status?: ToolStatus; note?: string }) => Promise<void> }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("Todos");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = tools.find((t) => t.id === selectedId) ?? null;
  const result = tools.filter(t => (filter === "Todos" || t.status === filter) && `${t.name} ${t.id} ${t.category}`.toLowerCase().includes(query.toLowerCase()));
  return <>
    <PageIntro title="Ferramentas" description="Consulte o inventário, acompanhe a disponibilidade e registe intervenções." action={<button className="primary">+ Adicionar ferramenta</button>} />
    <section className="panel toolbar">
      <label className="search-input"><Icon name="search" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Pesquisar por nome, ID ou categoria" /></label>
      <div className="filter-tabs">{["Todos", "Disponível", "Indisponível", "Em conserto"].map(f => <button className={filter === f ? "active" : ""} onClick={() => setFilter(f)} key={f}>{f}<b>{f === "Todos" ? tools.length : tools.filter(t => t.status === f).length}</b></button>)}</div>
    </section>
    <section className="panel table-panel">
      <div className="panel-title"><div><h3>{result.length} ferramentas</h3><p>Inventário atualizado há instantes</p></div></div>
      <div className="data-table tool-table">
        <div className="table-head"><span>Ferramenta</span><span>Categoria</span><span>Estado</span><span>Cacifo</span><span /></div>
        {result.map((t) => <button className="table-row" key={t.id} onClick={() => setSelectedId(t.id)}><span className="tool-name"><span className="tool-thumb"><img src="/assets/918f2.png" alt="" /></span><span><b>{t.name}</b><small>{t.id}</small></span></span><span>{t.category}</span><Status>{t.status}</Status><span>{t.locker}</span><Icon name="chevron" size={17} /></button>)}
      </div>
    </section>
    {selected && <ToolDrawer tool={selected} onClose={() => setSelectedId(null)} onUpdate={onUpdateTool} />}
  </>;
}

function Orders({ orders, initialFilter, onAdvanceOrder }: { orders: Order[]; initialFilter?: string; onAdvanceOrder: (id: string) => Promise<void> }) {
  const [filter, setFilter] = useState(initialFilter || "Todos");
  const tabs = ["Todos", "Por preparar", "À espera de recolha", "Atrasado", "Previsto para hoje"];
  const result = filter === "Todos" ? orders : orders.filter(o => o.status === filter);
  return <>
    <PageIntro title="Pedidos" description="Prepare entregas, acompanhe recolhas e resolva devoluções pendentes." />
    <div className="order-tabs">{tabs.map(t => <button key={t} className={filter === t ? "active" : ""} onClick={() => setFilter(t)}><span>{t}</span><b>{t === "Todos" ? orders.length : orders.filter(o => o.status === t).length}</b></button>)}</div>
    <section className="panel table-panel">
      <div className="panel-title"><div><h3>{result.length} pedidos</h3><p>Ordenados por prioridade operacional</p></div><button className="secondary">Exportar lista</button></div>
      <div className="data-table orders-table">
        <div className="table-head"><span>Pedido / Cliente</span><span>Ferramenta</span><span>Cacifo</span><span>Data e hora</span><span>Estado</span><span>Ação</span></div>
        {result.map((o) => <div className="table-row" key={o.id}><span><b>{o.id}</b><button className="client-link">{o.client}</button></span><span><b>{o.tool}</b></span><span className="locker-code">{o.locker}</span><span><b>{o.date}</b><small>{o.time}</small></span><Status>{o.status}</Status><span>{o.status === "Por preparar" ? <button className="compact-primary" onClick={() => void onAdvanceOrder(o.id)}>Marcar preparado</button> : o.status === "Atrasado" ? <button className="compact-primary">Contactar cliente</button> : <button className="icon-button"><Icon name="chevron" size={17} /></button>}</span></div>)}
      </div>
    </section>
  </>;
}

function Lockers({ lockers }: { lockers: Locker[] }) {
  const [selectedId, setSelectedId] = useState<string>(lockers[6]?.id ?? lockers[0]?.id ?? "");
  const selected = lockers.find((l) => l.id === selectedId) ?? null;
  const freeCount = lockers.filter((l) => l.status === "Livre").length;
  return <>
    <PageIntro title="Cacifos" description="Estado em tempo real dos cacifos da localização Vetora Setor Bueno." action={<div className="live"><i /> Atualização em tempo real</div>} />
    <div className="locker-layout">
      <section className="panel locker-map">
        <div className="panel-title"><div><h3>Mapa de cacifos</h3><p>{lockers.length} unidades · {freeCount} livres</p></div><div className="locker-legend">{["Livre", "Ocupado", "A aguardar recolha", "Avariado"].map(x => <span key={x}><i className={`locker-${x.toLowerCase().replaceAll(" ", "-")}`} />{x}</span>)}</div></div>
        {["A", "B", "C"].map(row => <div className="locker-row" key={row}><b>Fila {row}</b><div>{lockers.filter(l => l.id.startsWith(row)).map(l => <button key={l.id} className={`locker locker-${l.status.toLowerCase().replaceAll(" ", "-")}${selected?.id === l.id ? " selected" : ""}`} onClick={() => setSelectedId(l.id)}><Icon name="locker" size={24} /><strong>{l.id}</strong><span>{l.status}</span></button>)}</div></div>)}
      </section>
      <aside className="panel locker-detail">
        {selected ? <><div className="panel-title"><div><span className="eyebrow">DETALHE</span><h3>Cacifo {selected.id}</h3></div><Status>{selected.status}</Status></div>
          {selected.tool ? <><div className="associated"><span className="tool-thumb"><img src="/assets/918f2.png" alt="" /></span><div><small>Ferramenta associada</small><b>{selected.tool}</b><span>{selected.order}</span></div></div><div className="detail-grid"><span>Pedido<b>{selected.order}</b></span><span>Última alteração<b>Hoje, 09:54</b></span></div></> : <div className="empty-state"><Icon name="locker" size={28} /><b>Sem associação</b><p>Este cacifo está livre e pronto para receber uma ferramenta.</p></div>}
          <div className="rfid-note"><Icon name="user" /><p><b>Abertura presencial</b>A abertura é efetuada exclusivamente através do cartão RFID do funcionário.</p></div>
        </> : <div className="empty-state"><p>Selecione um cacifo.</p></div>}
      </aside>
    </div>
  </>;
}

function Messages({ conversations, onSendMessage }: { conversations: Conversation[]; onSendMessage: (id: string, text: string) => Promise<void> }) {
  const [selected, setSelected] = useState(0);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const contact = conversations[selected] ?? conversations[0];
  const unreadTotal = conversations.reduce((sum, c) => sum + c.unread, 0);

  if (!contact) return null;

  return <>
    <PageIntro title="Mensagens" description="Converse com clientes e mantenha o contexto de cada pedido." />
    <section className="chat-shell">
      <aside className="conversation-list">
        <div className="conversation-head"><h3>Conversas</h3><b>{unreadTotal} não lidas</b></div>
        <label className="search-input"><Icon name="search" size={18} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Pesquisar cliente" /></label>
        {conversations.filter(c => c.name.toLowerCase().includes(query.toLowerCase())).map((c) => { const index = conversations.indexOf(c); return <button className={`conversation ${index === selected ? "active" : ""}`} key={c.id} onClick={() => setSelected(index)}><div className="activity-avatar">{c.name.split(" ").map(x => x[0]).join("").slice(0, 2)}</div><div><b>{c.name}</b><p>{c.message}</p></div><span><small>{c.time}</small>{c.unread > 0 && <i>{c.unread}</i>}</span></button>; })}
      </aside>
      <div className="chat">
        <div className="chat-head"><div className="activity-avatar">{contact.name.split(" ").map(x => x[0]).join("").slice(0, 2)}</div><div><h3>{contact.name}</h3><span><i /> Online há 12 min</span></div><button className="secondary">Ver cliente</button></div>
        <div className="messages">
          <div className="day-separator">Hoje</div>
          <div className="bubble client">Bom dia. Posso levantar a ferramenta um pouco mais cedo?<small>10:32</small></div>
          <div className="bubble staff">Bom dia, {contact.name.split(" ")[0]}. Sim, o pedido estará pronto no cacifo A-07 a partir das 11:00.<small>10:34 · Lida</small></div>
          <div className="bubble client">{contact.message}<small>{contact.time}</small></div>
          {contact.sent.map((s, i) => <div className="bubble staff" key={i}>{s}<small>Agora · Enviada</small></div>)}
        </div>
        <form className="message-box" onSubmit={e => { e.preventDefault(); if (message.trim()) { void onSendMessage(contact.id, message); setMessage(""); } }}><textarea value={message} onChange={e => setMessage(e.target.value)} placeholder="Escrever mensagem..." /><button className="primary" aria-label="Enviar"><Icon name="send" size={18} /></button></form>
      </div>
      <aside className="contact-card"><span className="eyebrow">FICHA RÁPIDA</span><div className="contact-avatar">{contact.name.split(" ").map(x => x[0]).join("").slice(0, 2)}</div><h3>{contact.name}</h3><p>Cliente desde março de 2024</p><div><span>Telefone<b>{contact.phone}</b></span><span>Email<b>{contact.email}</b></span><span>Histórico de atrasos<b className={contact.delays ? "warning-text" : ""}>{contact.delays} ocorrências</b></span></div><button className="secondary full">Ver histórico completo</button></aside>
    </section>
  </>;
}

function ActivityLog({ activity }: { activity: ActivityItem[] }) {
  const [area, setArea] = useState("Todas as áreas");
  const result = area === "Todas as áreas" ? activity : activity.filter(a => a.area === area);
  return <>
    <PageIntro title="Registo de Atividade" description="Histórico automático das ações realizadas pela equipa e pelo sistema." action={<button className="secondary">Exportar registo</button>} />
    <section className="panel log-filters"><label><span>Área</span><select value={area} onChange={e => setArea(e.target.value)}><option>Todas as áreas</option><option>Pedidos</option><option>Ferramentas</option><option>Cacifos</option><option>Mensagens</option></select></label><label><span>Funcionário</span><select><option>Todos os funcionários</option><option>Pedro Silva</option><option>Mafalda Rocha</option><option>Joana Lopes</option></select></label><label><span>Período</span><select><option>Últimos 7 dias</option><option>Hoje</option><option>Últimos 30 dias</option></select></label><label className="search-input"><Icon name="search" size={18} /><input placeholder="Pesquisar ação ou ID" /></label></section>
    <section className="panel log-list"><div className="panel-title"><div><h3>{result.length} ações registadas</h3><p>Os registos são automáticos e não podem ser alterados.</p></div></div>{result.map((a, i) => <div className="log-row" key={a.time + i}><span className={`log-icon log-${a.area.toLowerCase()}`}><Icon name={a.area === "Pedidos" ? "clipboard" : a.area === "Ferramentas" ? "tool" : a.area === "Cacifos" ? "locker" : "message"} size={18} /></span><div><p><b>{a.person}</b> {a.action}</p><small>{a.time}</small></div><Status>{a.area}</Status></div>)}</section>
  </>;
}

function Login({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState("pedro.silva@vetora.pt");
  const [password, setPassword] = useState("vetora2025");
  return <main className="login-page">
    <section className="login-art"><div className="login-brand"><Logo /><span>GESTÃO</span></div><div><span className="eyebrow">OPERAÇÕES VETORA</span><h1>Ferramentas prontas.<br />Operações sob controlo.</h1><p>Gestão integrada de pedidos, ferramentas e cacifos inteligentes.</p></div><small>Vetora · Setor Bueno</small></section>
    <section className="login-form"><form onSubmit={e => { e.preventDefault(); onLogin(); }}><div className="mobile-login-logo"><Logo /></div><span className="eyebrow">ÁREA RESERVADA</span><h2>Iniciar sessão</h2><p>Utilize as suas credenciais de funcionário.</p><label><span>Email de funcionário</span><input type="email" value={email} onChange={e => setEmail(e.target.value)} /></label><label><span>Palavra-passe</span><input type="password" value={password} onChange={e => setPassword(e.target.value)} /></label><div className="login-helper"><label><input type="checkbox" defaultChecked /> Manter sessão iniciada</label><button type="button">Recuperar acesso</button></div><button className="primary full">Entrar no painel <Icon name="arrow" size={18} /></button><div className="security-note"><Icon name="history" /><span><b>Acesso rastreado</b>Todas as ações ficam associadas à sua conta de funcionário.</span></div></form></section>
  </main>;
}

export default function App() {
  const [loggedIn, setLoggedIn] = useState(true);
  const [section, setSection] = useState<Section>("Dashboard");
  const [orderFilter, setOrderFilter] = useState<string>();
  const [mobileNav, setMobileNav] = useState(false);

  const [tools, setTools] = useState<Tool[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [lockers, setLockers] = useState<Locker[]>([]);
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);

  const loadActivity = useCallback(async () => {
    const data = await restRequest<ActivityItem[]>("/api/activity");
    setActivity(data);
  }, []);

  useEffect(() => {
    void Promise.all([
      restRequest<Tool[]>("/api/tools").then(setTools),
      restRequest<Order[]>("/api/orders").then(setOrders),
      restRequest<Locker[]>("/api/lockers").then(setLockers),
      restRequest<ActivityItem[]>("/api/activity").then(setActivity),
      restRequest<Conversation[]>("/api/conversations").then(setConversations),
    ]);
  }, []);

  const handleUpdateTool = useCallback(async (id: string, payload: { status?: ToolStatus; note?: string }) => {
    const updated = await restRequest<Tool>(`/api/tools/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
    setTools((prev) => prev.map((t) => (t.id === id ? updated : t)));
    await loadActivity();
  }, [loadActivity]);

  const handleAdvanceOrder = useCallback(async (id: string) => {
    const updated = await restRequest<Order>(`/api/orders/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ status: "À espera de recolha" }),
    });
    setOrders((prev) => prev.map((o) => (o.id === id ? updated : o)));
    await loadActivity();
  }, [loadActivity]);

  const handleSendMessage = useCallback(async (id: string, text: string) => {
    const updated = await restRequest<Conversation>(`/api/conversations/${encodeURIComponent(id)}/messages`, {
      method: "POST",
      body: JSON.stringify({ text }),
    });
    setConversations((prev) => prev.map((c) => (c.id === id ? updated : c)));
    await loadActivity();
  }, [loadActivity]);

  const unreadCount = conversations.reduce((sum, c) => sum + c.unread, 0);

  const navigate = (s: Section, filter?: string) => {
    setSection(s);
    setOrderFilter(filter);
    setMobileNav(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const content = useMemo(() => {
    if (section === "Dashboard") return <Dashboard activity={activity} orders={orders} navigate={navigate} />;
    if (section === "Ferramentas") return <Tools tools={tools} onUpdateTool={handleUpdateTool} />;
    if (section === "Pedidos") return <Orders orders={orders} initialFilter={orderFilter} onAdvanceOrder={handleAdvanceOrder} />;
    if (section === "Cacifos") return <Lockers lockers={lockers} />;
    if (section === "Mensagens") return <Messages conversations={conversations} onSendMessage={handleSendMessage} />;
    return <ActivityLog activity={activity} />;
  }, [section, orderFilter, tools, orders, lockers, activity, conversations, handleUpdateTool, handleAdvanceOrder, handleSendMessage]);

  if (!loggedIn) return <Login onLogin={() => setLoggedIn(true)} />;
  return <div className="app-shell">
    <div className={mobileNav ? "mobile-backdrop show" : "mobile-backdrop"} onClick={() => setMobileNav(false)} />
    <div className={mobileNav ? "sidebar-wrap open" : "sidebar-wrap"}><Sidebar section={section} unreadCount={unreadCount} onNavigate={navigate} onLogout={() => setLoggedIn(false)} /></div>
    <div className="main"><Header section={section} onMenu={() => setMobileNav(true)} /><main className="content">{content}</main></div>
  </div>;
}
