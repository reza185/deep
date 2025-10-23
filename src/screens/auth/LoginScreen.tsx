import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Button, TextInput, Text, Card, Switch, IconButton } from 'react-native-paper';
import { useStore } from '../../store/useStore';
import { useTranslation } from 'react-i18next';
const FormData = require('form-data');
const LoginScreen: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { login, language, setLanguage } = useStore();
  
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isDark, setIsDark] = useState(false); // state داخلی برای دارک مود

  const handleLogin = () => {
    const success = login(username, password);
    if (!success) {
      alert('Invalid credentials! Try: operator1/supervisor1/manager1');
    }
  };

  const toggleLanguage = () => {
    const newLang = language === 'fa' ? 'en' : 'fa';
    setLanguage(newLang);
    i18n.changeLanguage(newLang);
  };

  const toggleDarkMode = () => {
    setIsDark(!isDark);
  };

  return (
    <ScrollView contentContainerStyle={[styles.container, isDark && styles.darkContainer]}>
      <Card style={[styles.card, isDark && styles.darkCard]}>
        <Card.Content>
          <View style={styles.header}>
            <Text variant="headlineMedium" style={[styles.title, isDark && styles.darkText]}>
              {t('welcome')} TPM App
            </Text>
            <IconButton
              icon={isDark ? "white-balance-sunny" : "moon-waxing-crescent"}
              iconColor={isDark ? "#FFD700" : "#6b7280"}
              size={28}
              onPress={toggleDarkMode}
              style={[styles.themeButton, isDark && styles.darkThemeButton]}
              mode="contained-tonal"
            />
          </View>
          
          <TextInput
            label={t('username')}
            value={username}
            onChangeText={setUsername}
            style={styles.input}
            mode="outlined"
            theme={{
              colors: {
                primary: isDark ? '#6366f1' : '#005CB9',
                background: isDark ? '#374151' : 'rgba(222, 241, 255, 1)',
                text: isDark ? '#f9fafb' : '#000000',
                placeholder: isDark ? '#9ca3af' : '#6b7280'
              }
            }}
            left={<TextInput.Icon icon="account" color={isDark ? "#9ca3af" : "#6b7280"} />}
          />
          
          <TextInput
            label={t('password')}
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            style={styles.input}
            mode="outlined"
            theme={{
              colors: {
                primary: isDark ? '#6366f1' : '#005CB9',
                background: isDark ? '#374151' : 'rgba(222, 241, 255, 1)',
                text: isDark ? '#f9fafb' : '#000000',
                placeholder: isDark ? '#9ca3af' : '#6b7280'
              }
            }}
            left={<TextInput.Icon icon="lock" color={isDark ? "#9ca3af" : "#6b7280"} />}
            right={
              <TextInput.Icon 
                icon={showPassword ? "eye-off" : "eye"} 
                color={isDark ? "#9ca3af" : "#6b7280"}
                onPress={() => setShowPassword(!showPassword)}
              />
            }
          />
          
          <Button 
            mode="contained" 
            onPress={handleLogin} 
            style={styles.button}
            icon="login"
            theme={{
              colors: {
                primary: isDark ? '#6366f1' : '#005CB9',
                onPrimary: '#ffffff'
              }
            }}
          >
            {t('login')}
          </Button>
          
          <View style={styles.languageContainer}>
            <Text variant="bodyMedium" style={isDark && styles.darkText}>
              {language === 'fa' ? 'فارسی' : 'English'}
            </Text>
            <Switch
              value={language === 'fa'}
              onValueChange={toggleLanguage}
              color={isDark ? '#6366f1' : '#005CB9'}
            />
          </View>
          
          <Text variant="bodySmall" style={[styles.demoText, isDark && styles.darkDemoText]}>
            Demo Accounts:{'\n'}
            operator1 / anypass{'\n'}
            supervisor1 / anypass{'\n'}
            manager1 / anypass
          </Text>
        </Card.Content>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#ffffff',
  },
  darkContainer: {
    backgroundColor: '#1f2937',
  },
  card: {
    elevation: 4,
    borderRadius: 12,
    backgroundColor: 'rgba(222, 241, 255, 1)',
  },
  darkCard: {
    backgroundColor: '#374151',
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 30,
  },
  title: {
    textAlign: 'center',
    fontWeight: 'bold',
    color: 'black',
    flex: 1,
    marginRight: 10,
  },
  darkText: {
    color: '#f9fafb',
  },
  input: {
    marginBottom: 16,
  },
  button: {
    marginTop: 8,
    paddingVertical: 6,
  },
  languageContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
    paddingHorizontal: 8,
  },
  demoText: {
    textAlign: 'center',
    marginTop: 20,
    color: 'gray',
    lineHeight: 20,
  },
  darkDemoText: {
    color: '#d1d5db',
  },
  themeButton: {
    backgroundColor: 'rgba(0, 92, 185, 0.1)',
    borderRadius: 12,
  },
  darkThemeButton: {
    backgroundColor: 'rgba(99, 102, 241, 0.2)',
  },
});

export default LoginScreen;