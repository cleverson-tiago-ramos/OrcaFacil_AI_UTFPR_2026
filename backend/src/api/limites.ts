export function criarLimites(porMinuto = 6, simultaneas = 2) {
  const acessos = new Map<string, { inicio: number; quantidade: number }>();
  let ativos = 0;
  return (ip: string) => {
    const agora = Date.now();
    for (const [chave, janela] of acessos) if (agora - janela.inicio >= 60000) acessos.delete(chave);
    const janela = acessos.get(ip) ?? { inicio: agora, quantidade: 0 };
    if (ativos >= simultaneas || janela.quantidade >= porMinuto ||
      (!acessos.has(ip) && acessos.size >= 10000)) return null;
    janela.quantidade++;
    acessos.set(ip, janela);
    ativos++;
    return () => { ativos--; };
  };
}
