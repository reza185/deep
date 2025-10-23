// اولین خط - حتماً باید اولین باشد
import 'react-native-gesture-handler';

// حل مشکل FormData برای SDK 53
import { Platform } from 'react-native';
if (Platform.OS !== 'web') {
  if (typeof global.FormData === 'undefined') {
    try {
      const FormData = require('form-data');
      global.FormData = FormData;
    } catch (error) {
      console.log('FormData polyfill loaded successfully');
    }
  }
}

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { Provider as PaperProvider } from 'react-native-paper';
import { StatusBar } from 'expo-status-bar';
import { I18nextProvider } from 'react-i18next';
import AppNavigator from './src/navigation/AppNavigator';
import { useStore } from './src/store/useStore';
import i18n from './src/localization/i18n';
import { theme } from './src/theme/theme';

export default function App() {
  const { language } = useStore();

  React.useEffect(() => {
    i18n.changeLanguage(language);
  }, [language]);

  return (
    <PaperProvider theme={theme}>
      <I18nextProvider i18n={i18n}>
        <NavigationContainer>
          <StatusBar style="auto" />
          <AppNavigator />
        </NavigationContainer>
      </I18nextProvider>
    </PaperProvider>
  );
}