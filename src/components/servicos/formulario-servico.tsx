import { Check } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { AccessibilityInfo, Keyboard, Switch, View, StyleSheet } from 'react-native';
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

  const enviando = useRef(false);

  async function enviar() {
    if (enviando.current) return;
    enviando.current = true;
    Keyboard.dismiss();
    setErro('');
    setOcupado(true);
    try {
      if (!nome.trim()) throw new Error('Informe o nome do serviço.');
      const precoCentavos = gratuito ? 0 : lerPreco(preco);
      if (!gratuito && precoCentavos === 0) throw new Error('Marque a opção Serviço gratuito para cadastrar preço zero.');
      await salvar({ nome, descricao, codigoUnidade: unidade, aceitaFracoes, gratuito, precoCentavos });
    } catch (e) {
      const mensagem = e instanceof Error ? e.message : 'Não foi possível salvar o serviço.';
      setErro(mensagem);
      AccessibilityInfo.announceForAccessibility(mensagem);
    } finally { enviando.current = false; setOcupado(false); }
  }

  return <Cartao>
    <ThemedText accessibilityRole="header" type="subtitle">{servico ? 'Editar serviço' : 'Novo serviço'}</ThemedText>
    <Campo rotulo="Nome" placeholder="Ex.: Pintura de parede" editable={!ocupado} value={nome} onChangeText={setNome} maxLength={100} />
    <Campo rotulo="Descrição opcional" editable={!ocupado} value={descricao} onChangeText={setDescricao} maxLength={300} />
    <ThemedText>Unidade de cobrança · {unidade}</ThemedText>
    <View style={styles.unidades}>
      {unidades.map(u => <Botao key={u} icone={u === unidade ? Check : undefined} titulo={u} bloqueado={ocupado} agir={() => setUnidade(u)} secundario={u !== unidade} />)}
    </View>
    <View style={styles.opcao}>
      <ThemedText>Aceita quantidades fracionárias</ThemedText>
      <Switch disabled={ocupado} accessibilityLabel="Aceita quantidades fracionárias" value={aceitaFracoes} onValueChange={setFracoes} />
    </View>
    <View style={styles.opcao}>
      <ThemedText>Serviço gratuito</ThemedText>
      <Switch disabled={ocupado} accessibilityLabel="Serviço gratuito" value={gratuito} onValueChange={setGratuito} />
    </View>
    {!gratuito && <Campo rotulo="Preço em reais" placeholder="0,00" editable={!ocupado} keyboardType="decimal-pad" value={preco} onChangeText={setPreco} />}
    {erro ? <ThemedText themeColor="danger" accessibilityRole="alert" accessibilityLiveRegion="polite">{erro}</ThemedText> : null}
    <Botao icone={Check} titulo={ocupado ? 'Salvando…' : 'Salvar serviço'} agir={enviar} bloqueado={ocupado} />
    <Botao titulo="Cancelar edição" agir={fechar} bloqueado={ocupado} secundario />
  </Cartao>;
}

const styles = StyleSheet.create({
  unidades: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  opcao: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
});
