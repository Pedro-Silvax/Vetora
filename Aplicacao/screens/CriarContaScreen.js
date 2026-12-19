import React, { useState } from 'react';
import { apiRequest } from '../services/api';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import {
  COLOR_BG_MAIN,
  COLOR_PRIMARY_DARK,
  COLOR_PRIMARY_ORANGE,
  COLOR_AUTH_ACCENT,
  COLOR_AUTH_INPUT_LINE,
  COLOR_TEXT_PRIMARY,
  COLOR_TEXT_SECONDARY,
  COLOR_BLACK,
} from '../styles/color';
import AuthHero from '../components/AuthHero';
import {
  UserOutlineIcon,
  EyeIcon,
  EyeOffIcon,
  LongArrowRightIcon,
} from '../components/Icons';

export default function CriarContaScreen({ onNavigate, onLogin }) {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
    const [erro, setErro] = useState('');
  const [aEnviar, setAEnviar] = useState(false);

  const handleCriarConta = async () => {
    setErro('');
    setAEnviar(true);
    try {
      const dados = await apiRequest('/auth/registar', {
        method: 'POST',
        body: { nome, email, password },
      });
      onLogin(dados);
    } catch (e) {
      setErro(e.message);
    } finally {
      setAEnviar(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Top Hero Photo with 4px Orange Curved Bottom Border */}
        <AuthHero />

        {/* Title */}
        <Text style={styles.title}>Criar conta</Text>

        {/* Form */}
        <View style={styles.formContainer}>
          {/* Nome */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Nome</Text>
            <View style={styles.inputRow}>
              <TextInput
                value={nome}
                onChangeText={setNome}
                placeholder="Nome completo"
                placeholderTextColor={COLOR_TEXT_SECONDARY}
                autoCapitalize="words"
                style={styles.textInput}
              />
              <View style={styles.iconWrap}>
                <UserOutlineIcon size={21} color={COLOR_BLACK} strokeWidth={1.7} />
              </View>
            </View>
          </View>

          {/* E-mail */}
          <View style={[styles.fieldGroup, styles.fieldGroupSpaced]}>
            <Text style={styles.fieldLabel}>E-mail</Text>
            <View style={styles.inputRow}>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="example@gmail.com"
                placeholderTextColor={COLOR_TEXT_SECONDARY}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                style={styles.textInput}
              />
              <View style={styles.iconWrap}>
                <UserOutlineIcon size={21} color={COLOR_BLACK} strokeWidth={1.7} />
              </View>
            </View>
          </View>

          {/* Password */}
          <View style={[styles.fieldGroup, styles.fieldGroupSpaced]}>
            <Text style={styles.fieldLabel}>Password</Text>
            <View style={styles.inputRow}>
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="*********"
                placeholderTextColor={COLOR_TEXT_SECONDARY}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                style={styles.textInput}
              />
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setShowPassword(!showPassword)}
                style={styles.iconWrap}
                accessibilityLabel="Mostrar ou ocultar palavra-passe"
              >
                {showPassword ? (
                  <EyeOffIcon size={21} color={COLOR_BLACK} strokeWidth={1.7} />
                ) : (
                  <EyeIcon size={21} color={COLOR_BLACK} strokeWidth={1.7} />
                )}
              </TouchableOpacity>
            </View>
          </View>

          {/* Account Switch Link */}
          <View style={styles.linkRow}>
            <Text style={styles.linkBaseText}>Já possui uma conta ? </Text>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => onNavigate && onNavigate('Login')}
            >
              <Text style={styles.linkActionText}>Clique aqui</Text>
            </TouchableOpacity>
          </View>

          {/* Submit Button */}
          {erro && <Text style={styles.erroText}>{erro}</Text>}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleCriarConta}
            disabled={aEnviar}
            style={styles.submitButton}
          >
            <Text style={styles.submitButtonText}>Entrar</Text>
            <View style={styles.submitArrowWrap}>
              <LongArrowRightIcon
                width={26}
                height={18}
                color={COLOR_PRIMARY_ORANGE}
                strokeWidth={2}
              />
            </View>
            
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLOR_BG_MAIN,
  },
  contentContainer: {
    flexGrow: 1,
    backgroundColor: COLOR_BG_MAIN,
    paddingBottom: 48,
  },
  title: {
    textAlign: 'center',
    color: COLOR_PRIMARY_ORANGE,
    fontSize: 25,
    fontWeight: '400',
    marginTop: 10,
  },
  formContainer: {
    paddingHorizontal: 30,
    marginTop: 68,
  },
  fieldGroup: {
    width: '100%',
  },
  fieldGroupSpaced: {
    marginTop: 40,
  },
  fieldLabel: {
    color: COLOR_AUTH_ACCENT,
    fontSize: 17,
    fontWeight: '400',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1.5,
    borderBottomColor: COLOR_AUTH_INPUT_LINE,
    marginTop: 18,
    paddingBottom: 8,
  },
  textInput: {
    flex: 1,
    color: COLOR_TEXT_PRIMARY,
    fontSize: 15,
    paddingLeft: 8,
    paddingVertical: 0,
    ...(Platform.OS === 'web' ? { outlineStyle: 'none' } : {}),
  },
  iconWrap: {
    paddingLeft: 10,
    paddingRight: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  linkRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: 52,
    paddingRight: 6,
  },
  linkBaseText: {
    color: COLOR_TEXT_PRIMARY,
    fontSize: 15,
    fontWeight: '400',
  },
  linkActionText: {
    color: COLOR_AUTH_ACCENT,
    fontSize: 15,
    fontWeight: '400',
  },
  submitButton: {
    backgroundColor: COLOR_PRIMARY_DARK,
    height: 56,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 52,
  },
  submitButtonText: {
    color: COLOR_PRIMARY_ORANGE,
    fontSize: 19,
    fontWeight: '600',
  },
  submitArrowWrap: {
    marginLeft: 18,
    marginTop: 1,
  },
    erroText: {
    color: COLOR_AUTH_ACCENT,
    fontSize: 14,
    marginTop: 24,
  },
});
