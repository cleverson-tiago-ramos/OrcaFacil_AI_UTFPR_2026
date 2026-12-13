import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { listarServicos } from '@/database/catalogo-repository';
import { bancoLocal } from '@/database/connection';
import type { Servico } from '@/domain/orcamento/catalogo';

type CatalogoLocal = { estado: 'carregando' | 'erro' | 'pronto'; servicos: Servico[] };

export function useCatalogoLocal() {
  const [catalogo, definir] = useState<CatalogoLocal>({ estado: 'carregando', servicos: [] });
  const leituraAtiva = useRef<AbortController | null>(null);

  const recarregar = useCallback(() => {
    leituraAtiva.current?.abort();
    const leitura = new AbortController();
    leituraAtiva.current = leitura;
    definir(anterior => ({ ...anterior, estado: 'carregando' }));
    void bancoLocal().then(listarServicos).then(servicos => {
      if (!leitura.signal.aborted) definir({ estado: 'pronto', servicos });
    }).catch(() => {
      if (!leitura.signal.aborted) definir({ estado: 'erro', servicos: [] });
    });
  }, []);

  useFocusEffect(useCallback(() => {
    recarregar();
    return () => leituraAtiva.current?.abort();
  }, [recarregar]));

  return { catalogo, recarregar };
}
