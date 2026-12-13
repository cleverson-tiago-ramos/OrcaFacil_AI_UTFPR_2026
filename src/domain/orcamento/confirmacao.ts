import { prepararConfirmacao, type OrcamentoConfirmado } from './finalizar.ts';
import { analisarProposta, type ItemRevisao } from './revisao.ts';

export type Origem = 'manual' | 'inteligente';
type Registro = OrcamentoConfirmado & { origem: Origem };

export function criarConfirmacao(origem: Origem) {
  let fase: 'revisao' | 'dialogo' | 'gravando' | 'salvo' = 'revisao';
  let tentativa: Registro | null = null;

  function reiniciar() {
    if (fase === 'gravando' || fase === 'dialogo') return;
    fase = 'revisao';
    tentativa = null;
  }

  function abrir(itens: ItemRevisao[]) {
    if (fase !== 'revisao') return null;
    const { totalCentavos } = analisarProposta(itens);
    if (totalCentavos === null) return null;
    fase = 'dialogo';
    let ativo = true;
    return {
      totalCentavos,
      cancelar() {
        if (!ativo) return;
        ativo = false;
        fase = 'revisao';
      },
      async aceitar(gerarId: () => Promise<string>, gravar: (registro: Registro) => Promise<void>) {
        if (!ativo) return null;
        ativo = false;
        fase = 'gravando';
        try {
          // Uma repetição conserva também o instante original, mesmo após falha no retorno do commit.
          tentativa ??= { ...prepararConfirmacao(await gerarId(), itens, true), origem };
          await gravar(tentativa);
          fase = 'salvo';
          return tentativa;
        } catch (erro) {
          fase = 'revisao';
          throw erro;
        }
      },
    };
  }
  return { abrir, reiniciar };
}
