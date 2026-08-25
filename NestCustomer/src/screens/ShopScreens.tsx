import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, Image, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { storeApi } from '../api';
import { useAuth } from '../AuthContext';
import { colors, radius, space } from '../theme';
import { Body, Button, Empty, ErrorText, Input, Loading, Screen, Title } from '../ui';

function ProductRow({ item, onPress }: { item: any; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.card}>
      {item.image_url ? <Image source={{ uri: item.image_url }} style={styles.thumb} /> : <View style={styles.thumb} />}
      <Text style={styles.name}>{item.product_name}</Text>
      <Text style={styles.price}>${Number(item.price || 0).toFixed(2)}</Text>
    </Pressable>
  );
}

export function HomeScreen({ navigation }: any) {
  const [home, setHome] = useState<any>(null);
  const [err, setErr] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const load = async () => {
    try {
      setErr('');
      setHome(await storeApi.home());
    } catch (e: any) {
      setErr(e.message);
    }
  };
  useEffect(() => {
    load();
  }, []);
  if (!home && !err) {
    return <Loading />;
  }
  const products = home?.products || [];
  const cats = home?.super_categories || [];
  return (
    <Screen>
      <FlatList
        data={products}
        keyExtractor={p => String(p.id)}
        numColumns={2}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load().finally(() => setRefreshing(false)); }} />}
        ListHeaderComponent={
          <>
            <Title>Don't miss amazing grocery deals</Title>
            <Body>Sign up for the daily newsletter</Body>
            {err ? <ErrorText text={err} /> : null}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
              {cats.map((c: any) => (
                <Pressable key={c.id} style={styles.chip} onPress={() => navigation.navigate('Shop', { catType: 'super', slug: c.slug })}>
                  <Text style={styles.chipText}>{c.name}</Text>
                </Pressable>
              ))}
            </ScrollView>
            <Input placeholder="Search for items..." onSubmitEditing={e => navigation.navigate('Shop', { q: e.nativeEvent.text })} />
          </>
        }
        renderItem={({ item }) => (
          <View style={{ flex: 1, padding: 6 }}>
            <ProductRow item={item} onPress={() => navigation.navigate('Product', { slug: item.slug })} />
          </View>
        )}
        ListEmptyComponent={<Empty text="No products found." />}
      />
    </Screen>
  );
}

export function ShopScreen({ navigation, route }: any) {
  const q = route.params?.q || '';
  const catType = route.params?.catType;
  const slug = route.params?.slug;
  const [data, setData] = useState<any>({ results: [] });
  const [cats, setCats] = useState<any>(null);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const c = cats || (await storeApi.categories());
      if (!cats) {
        setCats(c);
      }
      const params = new URLSearchParams();
      if (q) {
        params.set('q', q);
      }
      params.set('page', String(page));
      params.set('limit', '12');
      if (catType) {
        params.set('cat_type', catType);
      }
      const lists = [...(c?.super || []), ...(c?.main || []), ...(c?.sub || []), ...(c?.mini || [])];
      const mapping = lists.find((x: any) => x.slug === slug);
      if (mapping) {
        params.set('cat_id', mapping.id);
      }
      setData(await storeApi.products(`?${params.toString()}`));
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }, [q, catType, slug, page, cats]);
  useEffect(() => {
    load();
  }, [load]);
  return (
    <Screen>
      <Title>Shop</Title>
      {err ? <ErrorText text={err} /> : null}
      {loading ? <Loading /> : null}
      <FlatList
        data={data.results || []}
        numColumns={2}
        keyExtractor={p => String(p.id)}
        renderItem={({ item }) => (
          <View style={{ flex: 1, padding: 6 }}>
            <ProductRow item={item} onPress={() => navigation.navigate('Product', { slug: item.slug })} />
          </View>
        )}
        ListEmptyComponent={!loading ? <Empty text="No products found." /> : null}
        onEndReached={() => {
          if (!data.max) {
            setPage(page + 1);
          }
        }}
      />
    </Screen>
  );
}

export function CategoriesScreen({ navigation }: any) {
  const [cats, setCats] = useState<any>(null);
  useEffect(() => {
    storeApi.categories().then(setCats).catch(() => {});
  }, []);
  if (!cats) {
    return <Loading />;
  }
  const superCats = cats.super || [];
  return (
    <Screen>
      <Title>Categories</Title>
      <FlatList
        data={superCats}
        keyExtractor={c => String(c.id)}
        renderItem={({ item }) => (
          <Pressable style={styles.listRow} onPress={() => navigation.navigate('Shop', { catType: 'super', slug: item.slug })}>
            <Text style={styles.name}>{item.name}</Text>
          </Pressable>
        )}
        ListEmptyComponent={<Empty text="No categories." />}
      />
    </Screen>
  );
}

export function ProductScreen({ route, navigation }: any) {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [qty, setQty] = useState('1');
  const [rate, setRate] = useState('5');
  const [comment, setComment] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const load = () => storeApi.product(route.params.slug).then(setData).catch(e => setErr(e.message));
  useEffect(() => {
    load();
  }, [route.params.slug]);
  if (!data?.product && !err) {
    return <Loading />;
  }
  const p = data?.product;
  if (!p) {
    return (
      <Screen>
        <ErrorText text={err || 'Product not found'} />
      </Screen>
    );
  }
  const images = p.additional_images?.length ? p.additional_images : p.gallery || [p.image_url];
  const add = async () => {
    try {
      await storeApi.addToCart({ product_id: p.id, quantity: Number(qty) || 1 });
      setMsg('Added to cart');
    } catch (e: any) {
      setErr(e.message);
    }
  };
  const review = async () => {
    if (!user) {
      return navigation.navigate('Login');
    }
    await storeApi.rate({ product_id: p.id, rate: Number(rate), comment, product_rate: Number(rate), client_comment: comment });
    setMsg('Review saved');
    load();
  };
  return (
    <Screen>
      <ScrollView>
        {images?.[0] ? <Image source={{ uri: images[0] }} style={styles.hero} /> : null}
        <Title>{p.product_name}</Title>
        <Text style={styles.price}>${Number(p.price || 0).toFixed(2)}</Text>
        <Body>{p.description || ''}</Body>
        <Body>Stock: {p.available}</Body>
        {err ? <ErrorText text={err} /> : null}
        {msg ? <Body>{msg}</Body> : null}
        <Input value={qty} onChangeText={setQty} keyboardType="number-pad" placeholder="Quantity" />
        <Button label="Add to cart" onPress={add} />
        <Title>Reviews</Title>
        {(p.ratings || p.reviews_list || []).map((r: any) => (
          <View key={r.id || r.comment} style={styles.card}>
            <Text>{r.rate || r.product_rate}★ {r.comment || r.client_comment}</Text>
          </View>
        ))}
        <Input placeholder="Rating 1-5" value={rate} onChangeText={setRate} keyboardType="number-pad" />
        <Input placeholder="Comment" value={comment} onChangeText={setComment} />
        <Button label="Submit review" onPress={review} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: radius.md, padding: space.sm, borderWidth: 1, borderColor: colors.border, marginBottom: 8 },
  thumb: { width: '100%', height: 140, backgroundColor: colors.cream, borderRadius: radius.sm, marginBottom: 8 },
  name: { color: colors.charcoal, fontWeight: '600' },
  price: { color: colors.forest, fontWeight: '700', marginVertical: 6 },
  chip: { backgroundColor: colors.cream, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, marginRight: 8 },
  chipText: { color: colors.charcoal, fontWeight: '600' },
  listRow: { backgroundColor: colors.white, padding: 16, marginBottom: 8, borderRadius: radius.sm },
  hero: { width: '100%', height: 240, borderRadius: radius.md, marginBottom: 12 },
});
