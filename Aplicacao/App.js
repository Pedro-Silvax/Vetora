import React, { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { View, StyleSheet, StatusBar, Platform } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import {
  COLOR_BG_MAIN,
  COLOR_PRIMARY_DARK,
  COLOR_TRANSPARENT,
} from './styles/color';

import LoginScreen from './screens/LoginScreen';
import CriarContaScreen from './screens/CriarContaScreen';
import DashboardScreen from './screens/DashboardScreen';
import FerramentasScreen from './screens/FerramentasScreen';
import DetalhesFerramentaScreen from './screens/DetalhesFerramentaScreen';
import AlugueisScreen from './screens/AlugueisScreen';
import HistoricoScreen from './screens/HistoricoScreen';
import ConfiguracoesScreen from './screens/ConfiguracoesScreen';
import ContactarNosScreen from './screens/ContactarNosScreen';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('Login');
  const [sessao, setSessao] = useState(null);
  const [aCarregar, setACarregar] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem('sessao')
      .then((valor) => {
        if (valor) {
          setSessao(JSON.parse(valor));
          setCurrentScreen('Dashboard');
        }
      })
      .finally(() => setACarregar(false));
  }, []);

    const iniciarSessao = (dados) => {
    AsyncStorage.setItem('sessao', JSON.stringify(dados));
    setSessao(dados);
    setCurrentScreen('Dashboard');
  };

    const navegar = (destino) => {
        if (destino === 'Sair') {
      AsyncStorage.removeItem('sessao');
      setSessao(null);
      setCurrentScreen('Login');
    } else {
      setCurrentScreen(destino);
    }
  };

  const isAuthScreen =
    currentScreen === 'Login' || currentScreen === 'CriarConta';

  const renderScreen = () => {
    switch (currentScreen) {
      case 'Login':
        return <LoginScreen onNavigate={navegar} onLogin={iniciarSessao} />;
      case 'CriarConta':
        return <CriarContaScreen onNavigate={navegar} onLogin={iniciarSessao} />;
            case 'Dashboard':
        return <DashboardScreen onNavigate={navegar} sessao={sessao} />;
      case 'Ferramentas':
        return <FerramentasScreen onNavigate={navegar} />;
      case 'DetalhesFerramenta':
        return <DetalhesFerramentaScreen onNavigate={navegar} />;
      case 'Alugueis':
        return <AlugueisScreen onNavigate={navegar} />;
      case 'Historico':
        return <HistoricoScreen onNavigate={navegar} />;
            case 'Configuracoes':
        return <ConfiguracoesScreen onNavigate={navegar} sessao={sessao} />; 
      case 'ContactarNos':
        return <ContactarNosScreen onNavigate={navegar} />;
      default:
        return <LoginScreen onNavigate={navegar} />;
    }
  };

  if (aCarregar) return null;
  
  return (
    <SafeAreaProvider>
      <View
        style={[
          styles.topSafeAreaFill,
          isAuthScreen && styles.authSafeAreaFill,
        ]}
      >
        <StatusBar
          barStyle="light-content"
          translucent={isAuthScreen}
          backgroundColor={isAuthScreen ? COLOR_TRANSPARENT : COLOR_PRIMARY_DARK}
        />
        <SafeAreaView
          style={[
            styles.safeContainer,
            isAuthScreen && styles.authSafeAreaFill,
          ]}
          edges={isAuthScreen ? [] : ['top']}
        >
          <View style={styles.mainViewport}>{renderScreen()}</View>
        </SafeAreaView>
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  topSafeAreaFill: {
    flex: 1,
    backgroundColor: COLOR_PRIMARY_DARK,
  },
  authSafeAreaFill: {
    backgroundColor: COLOR_BG_MAIN,
  },
  safeContainer: {
    flex: 1,
    backgroundColor: COLOR_PRIMARY_DARK,
  },
  mainViewport: {
    flex: 1,
    backgroundColor: COLOR_BG_MAIN,
    ...(Platform.OS === 'web'
      ? {
          maxWidth: 440,
          width: '100%',
          alignSelf: 'center',
        }
      : {}),
  },
});
