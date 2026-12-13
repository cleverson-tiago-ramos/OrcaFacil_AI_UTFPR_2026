import type { Provedor } from '../src/ia/provider.ts';
import { RespostaProvedorInvalida } from '../src/ia/gemini-provider.ts';
import { extracaoSchema } from '../src/ia/structured-output.ts';
import { falhaEvidencia } from '../src/validation/evidencias.ts';

// Somente para os ensaios sintéticos. Nenhum conteúdo do SDK entra no relatório.
export function observar(base: Provedor) {
  const contagem = { geracoes: 0, embeddings: 0, falhas: {} as Record<string, number>, suspenso: false };
  function registrar(chave: string) {
    contagem.falhas[chave] = (contagem.falhas[chave] ?? 0) + 1;
  }
  async function medir<T>(etapa: 'geracoes' | 'embeddings', sinal: AbortSignal, acao: () => Promise<T>) {
    if (contagem.suspenso) throw new Error('Ensaio suspenso.');
    sinal.throwIfAborted();
    contagem[etapa]++;
    // O serviço pode encerrar a corrida antes de a Promise do SDK rejeitar.
    const prazo = () => registrar(etapa + '_prazo');
    sinal.addEventListener('abort', prazo, { once: true });
    try { return await acao(); }
    catch (erro) {
      if (sinal.aborted) throw erro;
      const status = typeof erro === 'object' && erro && 'status' in erro && typeof erro.status === 'number' ? erro.status : 0;
      if (status >= 400 && status < 500) contagem.suspenso = true;
      const motivo = status || (erro instanceof RespostaProvedorInvalida ? 'formato' :
        erro instanceof Error && ['AbortError', 'TimeoutError'].includes(erro.name) ? 'prazo' : 'transporte');
      registrar(etapa + '_' + motivo);
      throw erro;
    } finally {
      sinal.removeEventListener('abort', prazo);
    }
  }
  const provedor: Provedor = {
    async extrair(texto, sinal, estrategia) {
      const bruto = await medir('geracoes', sinal, () => base.extrair(texto, sinal, estrategia));
      const r = extracaoSchema.safeParse(bruto);
      const falha = r.success ? falhaEvidencia(texto, r.data.ocorrencias) : 'schema';
      if (falha) registrar('extracao_' + falha);
      if (!r.success) {
        // Caminhos do schema estrito, sem chaves desconhecidas, mensagens ou valores.
        const campos = r.error.issues.map(i => i.path.filter(p => typeof p === 'string').join('.') || 'raiz');
        for (const campo of new Set(campos)) registrar('campo_' + campo);
      }
      return bruto;
    },
    incorporar: (texto, sinal) => medir('embeddings', sinal, () => base.incorporar(texto, sinal)),
  };
  return { provedor, contagem };
}
