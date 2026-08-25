import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { storeApi } from '../api';
import { useAuth } from '../AuthContext';
import { Body, Button, ErrorText, Input, Screen, Title } from '../ui';

export function LoginScreen({ navigation }: any) {
  const { refresh } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const submit = async () => {
    setErr('');
    try {
      await storeApi.login({ username, password });
      await refresh();
    } catch (e: any) {
      setErr(e.message);
    }
  };
  return (
    <Screen>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <Title>Login</Title>
        {err ? <ErrorText text={err} /> : null}
        <Input placeholder="Username or email" autoCapitalize="none" value={username} onChangeText={setUsername} />
        <Input placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} />
        <Button label="Log in" onPress={submit} />
        <Button label="Create account" onPress={() => navigation.navigate('Register')} />
        <Button label="Forgot password" onPress={() => navigation.navigate('Forgot')} />
      </KeyboardAvoidingView>
    </Screen>
  );
}

export function RegisterScreen({ navigation }: any) {
  const { refresh } = useAuth();
  const [f, setF] = useState({ username: '', email: '', password: '', password2: '' });
  const [err, setErr] = useState('');
  const submit = async () => {
    setErr('');
    try {
      await storeApi.register(f);
      await refresh();
    } catch (e: any) {
      setErr(e.message);
    }
  };
  return (
    <Screen>
      <ScrollView>
        <Title>Create an Account</Title>
        {err ? <ErrorText text={err} /> : null}
        <Input placeholder="Username" autoCapitalize="none" value={f.username} onChangeText={t => setF({ ...f, username: t })} />
        <Input placeholder="Email" autoCapitalize="none" value={f.email} onChangeText={t => setF({ ...f, email: t })} />
        <Input placeholder="Password" secureTextEntry value={f.password} onChangeText={t => setF({ ...f, password: t })} />
        <Input placeholder="Confirm password" secureTextEntry value={f.password2} onChangeText={t => setF({ ...f, password2: t })} />
        <Button label="Submit & Register" onPress={submit} />
        <Button label="Back to login" onPress={() => navigation.goBack()} />
      </ScrollView>
    </Screen>
  );
}

export function ForgotScreen({ navigation }: any) {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const submit = async () => {
    setErr('');
    try {
      const d = await storeApi.passwordReset(email);
      setMsg(d.detail || 'If that email exists, reset instructions were sent.');
    } catch (e: any) {
      setErr(e.message);
    }
  };
  return (
    <Screen>
      <Title>Reset password</Title>
      <Body>Enter your account email.</Body>
      {err ? <ErrorText text={err} /> : null}
      {msg ? <Body>{msg}</Body> : null}
      <Input placeholder="Email" autoCapitalize="none" value={email} onChangeText={setEmail} />
      <Button label="Send reset link" onPress={submit} />
      <Button label="Back" onPress={() => navigation.goBack()} />
    </Screen>
  );
}
