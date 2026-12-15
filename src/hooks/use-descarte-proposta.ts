import { usePreventRemove } from 'expo-router';
import { Alert } from 'react-native';
import { decidirDescarte } from '../services/tentativas';

export function useDescarteProposta(proteger: boolean, descartar: () => void, salvando = false) {
  usePreventRemove(proteger, ({ repeat }) => {
    if (salvando) return;
    const decidir = (confirmado: boolean) => decidirDescarte(confirmado, descartar, repeat);
    Alert.alert('Descartar a proposta?', 'O texto e as alterações desta tela serão descartados.', [
      { text: 'Continuar revisando', style: 'cancel', onPress: () => decidir(false) },
      { text: 'Descartar', style: 'destructive', onPress: () => decidir(true) },
    ]);
  });
}
