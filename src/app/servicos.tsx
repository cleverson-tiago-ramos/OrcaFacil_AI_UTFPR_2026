import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, CheckCircle2, Pencil, Plus } from 'lucide-react-native';
import { useRef, useState, type ElementRef } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Botao, Cartao } from '@/components/orcamento/controles';
import { FormularioServico } from '@/components/servicos/formulario-servico';
import { ThemedText } from '@/components/themed-text';
import { EstadoConsulta } from '@/components/ui/estado-consulta';
import { bancoLocal } from '@/database/connection';
import { salvarServico } from '@/database/catalogo-repository';
import { gerarId } from '@/database/id';
import type { Servico } from '@/domain/orcamento/catalogo';
import { moeda } from '@/domain/orcamento/financeiro';
import { useCatalogoLocal } from '@/hooks/use-catalogo-local';
import { useTheme } from '@/hooks/use-theme';

export default function Servicos() {
  const tema = useTheme();
  const { origem } = useLocalSearchParams<{ origem?: string }>();
  const retornar = origem === 'orcamento' || origem === 'manual';
  const { catalogo, recarregar } = useCatalogoLocal();
  const [edicao, setEdicao] = useState<Servico | null | undefined>(retornar ? null : undefined);
  const [salvou, setSalvou] = useState(false);
  const lista = useRef<ElementRef<typeof ScrollView>>(null);
  const total = catalogo.servicos.length;

  function editar(item: Servico | null) {
    setSalvou(false);
    setEdicao(item);
    lista.current?.scrollTo({ y: 0 });
  }

  return <SafeAreaView edges={['bottom', 'left', 'right']} style={{ flex: 1, backgroundColor: tema.background }}>
    <ScrollView ref={lista} automaticallyAdjustKeyboardInsets keyboardDismissMode="on-drag"
      contentContainerStyle={styles.conteudo} keyboardShouldPersistTaps="handled">
      {catalogo.estado === 'carregando' && <EstadoConsulta mensagem="Carregando catálogo…" carregando />}
      {catalogo.estado === 'erro' && <EstadoConsulta mensagem="Não foi possível abrir o catálogo local." repetir={recarregar} />}
      {salvou && <View style={styles.linha} accessible accessibilityLiveRegion="polite">
        <CheckCircle2 color={tema.success} size={18} />
        <ThemedText>Serviço salvo no catálogo.</ThemedText>
      </View>}
      {retornar && total > 0 && router.canGoBack() &&
        <Botao icone={ArrowLeft} titulo="Voltar ao orçamento" agir={() => router.back()} secundario />}
      {edicao !== undefined ? <FormularioServico key={edicao?.id ?? 'novo'} servico={edicao}
        fechar={() => setEdicao(undefined)} salvar={async dados => {
          try {
            const db = await bancoLocal();
            await salvarServico(db, { ...dados, id: edicao?.id ?? await gerarId(db) });
            recarregar();
            setSalvou(true);
            setEdicao(undefined);
            lista.current?.scrollTo({ y: 0 });
          } catch { throw new Error('Não foi possível salvar o serviço no catálogo.'); }
        }} /> : catalogo.estado === 'pronto' && <>
          <ThemedText themeColor="textSecondary">Defina os serviços, preços e unidades usados nos orçamentos.</ThemedText>
          <Botao icone={Plus} titulo="Novo serviço" agir={() => editar(null)} />
          {total === 0 ? <EstadoConsulta mensagem="Seu catálogo está vazio. Adicione o primeiro serviço para criar um orçamento." /> : <>
            <ThemedText accessibilityRole="header" type="smallBold" themeColor="textSecondary">
              {total === 1 ? '1 serviço cadastrado' : `${total} serviços cadastrados`}
            </ThemedText>
            {catalogo.servicos.map(s => <Cartao key={s.id}>
              <View style={styles.linha}>
                <View style={{ flex: 1, gap: 4 }}>
                  <ThemedText style={styles.nome}>{s.nome}</ThemedText>
                  <ThemedText type="smallBold" themeColor="primary">{s.gratuito ? 'Gratuito' : moeda(s.precoCentavos)} / {s.codigoUnidade}</ThemedText>
                </View>
                <Pressable accessibilityRole="button" accessibilityLabel={`Editar ${s.nome}`} onPress={() => editar(s)}
                  style={({ pressed }) => [styles.editar, { backgroundColor: tema.backgroundSelected, opacity: pressed ? 0.65 : 1 }]}>
                  <Pencil color={tema.primary} size={18} />
                </Pressable>
              </View>
              {s.descricao ? <ThemedText type="small" themeColor="textSecondary">{s.descricao}</ThemedText> : null}
            </Cartao>)}
          </>}
        </>}
    </ScrollView>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  conteudo: { padding: 16, paddingBottom: 24, width: '100%', maxWidth: 752, alignSelf: 'center', gap: 14 },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  nome: { fontWeight: '700', fontSize: 17 },
  editar: { width: 48, minHeight: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
});
