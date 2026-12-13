import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { bancoLocal } from '@/database/connection';
import type { ConexaoSql } from '@/database/tipos';
import { DataInvalida } from '@/services/orcamentos/filtros';

type Consulta<T> = { estado: 'carregando' } | { estado: 'erro'; mensagem: string } |
  { estado: 'pronto'; dados: T };

export function useConsulta<T>(ler: (db: ConexaoSql) => Promise<T>, mensagem: string) {
  const [resultado, definir] = useState<Consulta<T>>({ estado: 'carregando' });
  const recarregar = useRef<() => void>(() => undefined);

  useFocusEffect(useCallback(() => {
    let geracao = 0;
    function consultar() {
      const atual = ++geracao;
      // No retorno, conservar a lista montada para preservar posição e foco.
      definir(anterior => anterior.estado === 'pronto' ? anterior : { estado: 'carregando' });
      void bancoLocal().then(ler).then(dados => {
        if (atual === geracao) definir({ estado: 'pronto', dados });
      }).catch(erro => {
        if (atual === geracao) definir({ estado: 'erro', mensagem: erro instanceof DataInvalida ? erro.message : mensagem });
      });
    }
    recarregar.current = consultar;
    consultar();
    return () => { geracao++; recarregar.current = () => undefined; };
  }, [ler, mensagem]));

  return { resultado, recarregar: () => recarregar.current() };
}
