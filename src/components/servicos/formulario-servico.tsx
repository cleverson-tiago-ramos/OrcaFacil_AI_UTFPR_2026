import { useState } from 'react';
import { Switch, View, StyleSheet } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Botao, Campo, Cartao } from '@/components/orcamento/controles';
import { lerPreco, unidades, type Servico, type Unidade } from '@/domain/orcamento/catalogo';

export function FormularioServico({ servico, salvar, fechar }: {
  servico: Servico | null; salvar: (servico: Omit<Servico, 'id'>) => Promise<void>; fechar: () => void;
}) {
  const [nome, setNome] = useState(servico?.nome ?? '');
  const [descricao, setDescricao] = useState(servico?.descricao ?? '');
  const [unidade, setUnidade] = useState<Unidade>(servico?.codigoUnidade ?? 'un');
  const [aceitaFracoes, setFracoes] = useState(servico?.aceitaFracoes ?? false);
  const [gratuito, setGratuito] = useState(servico?.gratuito ?? false);
  const [preco, setPreco] = useState(servico ? (BigInt(servico.precoCentavos) / 100n).toString() + ',' +
    String(BigInt(servico.precoCentavos) % 100n).padStart(2, '0') : '');
  const [erro, setErro] = useState('');
  const [ocupado, setOcupado] = useState(false);

  async function enviar() {
    setErro('');
    setOcupado(true);
    try {
      if (!nome.trim()) throw new Error('Informe o nome do serviço.');
      const precoCentavos = gratuito ? 0 : lerPreco(preco);
      if (!gratuito && precoCentavos === 0) throw new Error('Marque a opção Serviço gratuito para cadastrar preço zero.');
      await salvar({ nome, descricao, codigoUnidade: unidade, aceitaFracoes, gratuito, precoCentavos });
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível salvar o serviço.');
    } finally { setOcupado(false); }
  }

  return <Cartao>
    <ThemedText accessibilityRole="header" type="subtitle">{servico ? 'Editar serviço' : 'Novo serviço'}</ThemedText>
    <Campo rotulo="Nome" value={nome} onChangeText={setNome} maxLength={100} />
    <Campo rotulo="Descrição opcional" value={descricao} onChangeText={setDescricao} maxLength={300} />
    <ThemedText>Unidade de cobrança · {unidade}</ThemedText>
    <View style={styles.unidades}>
      {unidades.map(u => <Botao key={u} titulo={u} agir={() => setUnidade(u)} secundario={u !== unidade} />)}
    </View>
    <View style={styles.opcao}>
      <ThemedText>Aceita quantidades fracionárias</ThemedText>
      <Switch accessibilityLabel="Aceita quantidades fracionárias" value={aceitaFracoes} onValueChange={setFracoes} />
    </View>
    <View style={styles.opcao}>
      <ThemedText>Serviço gratuito</ThemedText>
      <Switch accessibilityLabel="Serviço gratuito" value={gratuito} onValueChange={setGratuito} />
    </View>
    {!gratuito && <Campo rotulo="Preço em reais" keyboardType="decimal-pad" value={preco} onChangeText={setPreco} />}
    {erro ? <ThemedText accessibilityRole="alert" accessibilityLiveRegion="polite">{erro}</ThemedText> : null}
    <Botao titulo="Salvar serviço" agir={enviar} bloqueado={ocupado} />
    <Botao titulo="Cancelar edição" agir={fechar} bloqueado={ocupado} secundario />
  </Cartao>;
}

const styles = StyleSheet.create({
  unidades: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  opcao: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
});
