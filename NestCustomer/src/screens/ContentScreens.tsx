import React, { useEffect, useState } from 'react';
import { FlatList, Pressable, Text } from 'react-native';
import { storeApi } from '../api';
import { colors } from '../theme';
import { Body, Button, Empty, ErrorText, Input, Loading, Screen, Title } from '../ui';

export function VendorsScreen({ navigation }: any) {
  const [data, setData] = useState<any>({ results: [] });
  useEffect(() => {
    storeApi.vendors().then(setData).catch(() => {});
  }, []);
  const rows = data.results || data || [];
  return (
    <Screen>
      <Title>Stores</Title>
      <FlatList
        data={Array.isArray(rows) ? rows : []}
        keyExtractor={v => String(v.id || v.slug)}
        renderItem={({ item }) => (
          <Pressable style={{ backgroundColor: colors.white, padding: 14, marginBottom: 8 }} onPress={() => navigation.navigate('VendorDetail', { slug: item.slug })}>
            <Text>{item.display_name || item.username}</Text>
          </Pressable>
        )}
        ListEmptyComponent={<Empty text="No vendors." />}
      />
    </Screen>
  );
}

export function VendorDetailScreen({ route, navigation }: any) {
  const [data, setData] = useState<any>(null);
  useEffect(() => {
    storeApi.vendor(route.params.slug).then(setData).catch(() => {});
  }, [route.params.slug]);
  if (!data) {
    return <Loading />;
  }
  const v = data.vendor || data;
  const products = data.products || [];
  return (
    <Screen>
      <Title>{v.display_name || v.username}</Title>
      <Body>{v.bio || ''}</Body>
      <FlatList
        data={products}
        keyExtractor={p => String(p.id)}
        renderItem={({ item }) => (
          <Pressable onPress={() => navigation.navigate('Product', { slug: item.slug })}>
            <Body>
              {item.product_name} ${item.price}
            </Body>
          </Pressable>
        )}
      />
    </Screen>
  );
}

export function BlogScreen({ navigation }: any) {
  const [data, setData] = useState<any>({ results: [] });
  useEffect(() => {
    storeApi.blog().then(setData).catch(() => {});
  }, []);
  const rows = data.results || [];
  return (
    <Screen>
      <Title>Blog</Title>
      <FlatList
        data={rows}
        keyExtractor={p => String(p.id || p.slug)}
        renderItem={({ item }) => (
          <Pressable style={{ backgroundColor: colors.white, padding: 14, marginBottom: 8 }} onPress={() => navigation.navigate('Post', { slug: item.slug })}>
            <Text>{item.title}</Text>
          </Pressable>
        )}
        ListEmptyComponent={<Empty text="No posts." />}
      />
    </Screen>
  );
}

export function PostScreen({ route }: any) {
  const [post, setData] = useState<any>(null);
  useEffect(() => {
    storeApi.post(route.params.slug).then(setData).catch(() => {});
  }, [route.params.slug]);
  if (!post) {
    return <Loading />;
  }
  const p = post.post || post;
  return (
    <Screen>
      <Title>{p.title}</Title>
      <Body>{p.content || p.excerpt || ''}</Body>
    </Screen>
  );
}

export function ContactScreen() {
  const [f, setF] = useState({ name: '', email: '', subject: '', message: '' });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  return (
    <Screen>
      <Title>Contact</Title>
      {err ? <ErrorText text={err} /> : null}
      {msg ? <Body>{msg}</Body> : null}
      <Input placeholder="Name" value={f.name} onChangeText={t => setF({ ...f, name: t })} />
      <Input placeholder="Email" value={f.email} onChangeText={t => setF({ ...f, email: t })} />
      <Input placeholder="Subject" value={f.subject} onChangeText={t => setF({ ...f, subject: t })} />
      <Input placeholder="Message" value={f.message} onChangeText={t => setF({ ...f, message: t })} />
      <Button
        label="Send"
        onPress={async () => {
          setErr('');
          try {
            const d = await storeApi.contact(f);
            setMsg(d.detail || 'Sent');
          } catch (e: any) {
            setErr(e.message);
          }
        }}
      />
    </Screen>
  );
}
