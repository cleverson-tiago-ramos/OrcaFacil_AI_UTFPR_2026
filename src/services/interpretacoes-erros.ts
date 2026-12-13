const mensagens: Record<string, string> = {
  ENTRADA_INVALIDA: 'Revise o pedido e o catálogo antes de gerar.',
  LIMITE_DE_CORPO: 'O pedido e o catálogo excedem o tamanho aceito.',
  FORMATO_NAO_SUPORTADO: 'Não foi possível enviar o pedido no formato esperado.',
  LIMITE_DE_OCORRENCIAS: 'Divida o pedido em grupos de até 20 ocorrências.',
  LIMITE_DE_REQUISICOES: 'Há muitas solicitações. Aguarde um momento e tente novamente.',
  REVISAO_PRIVACIDADE: 'Revise o pedido e as descrições para remover dados pessoais.',
  RESPOSTA_IA_INVALIDA: 'O serviço devolveu uma resposta inválida. Seu texto foi preservado.',
  IA_INDISPONIVEL: 'O serviço de interpretação está indisponível.',
  TEMPO_LIMITE: 'A geração demorou mais que o esperado. Tente novamente.',
  REDE: 'Não foi possível conectar ao backend. Confira a conexão e o endereço.',
  ERRO_INTERNO: 'Não foi possível gerar o orçamento devido a uma falha interna.',
};

export class ErroInterpretacao extends Error {
  constructor(codigo: string) {
    super(Object.hasOwn(mensagens, codigo) ? mensagens[codigo] : mensagens.ERRO_INTERNO);
  }
}
