import { useNavigation, usePreventRemove } from 'expo-router';
import { Alert } from 'react-native';
import { decidirDescarte } from '../services/tentativas';

export function useDescarteProposta(proteger: boolean, descartar: () => void, salvando = false) {
  const navigation = useNavigation();
  usePreventRemove(proteger, ({ data }) => {
    if (salvando) return;
    const decidir = (confirmado: boolean) => decidirDescarte(confirmado, descartar, () => navigation.dispatch(data.action));
    Alert.alert('Descartar a proposta?', 'O texto e as alterações desta tela serão descartados.', [
      { text: 'Continuar revisando', style: 'cancel', onPress: () => decidir(false) },
      { text: 'Descartar', style: 'destructive', onPress: () => decidir(true) },
    ]);
  });
}
