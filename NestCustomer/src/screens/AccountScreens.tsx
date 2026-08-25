import React, { useEffect, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { storeApi } from '../api';
import { useAuth } from '../AuthContext';
import { colors } from '../theme';
import { Body, Button, Empty, ErrorText, Input, Loading, Screen, Title } from '../ui';

export function OrdersScreen({ navigation }: any) {
  const [orders, setOrders] = useState<any[]>([]);
  const [err, setErr] = useState('');
  const load = () => storeApi.orders().then(d => setOrders(d.results || [])).catch(e => setErr(e.message));
  useEffect(() => {
    load();
  }, []);
  return (
    <Screen>
      <Title>My Orders</Title>
      {err ? <ErrorText text={err} /> : null}
      <FlatList
        data={orders}
        keyExtractor={o => String(o.id)}
        onRefresh={load}
        refreshing={false}
        ListEmptyComponent={<Empty text="No orders yet." />}
        renderItem={({ item }) => (
          <Pressable onPress={() => navigation.navigate('OrderDetail', { id: item.id })} style={{ backgroundColor: colors.white, padding: 12, marginBottom: 8 }}>
            <Text>
              #{item.id} · {item.status} · ${item.amount}
            </Text>
            <Text>{item.order_date}</Text>
          </Pressable>
        )}
      />
    </Screen>
  );
}

export function OrderDetailScreen({ route }: any) {
  const [order, setOrder] = useState<any>(null);
  const [err, setErr] = useState('');
  const load = () => storeApi.order(route.params.id).then(setOrder).catch(e => setErr(e.message));
  useEffect(() => {
    load();
  }, [route.params.id]);
  if (!order && !err) {
    return <Loading />;
  }
  if (!order) {
    return (
      <Screen>
        <ErrorText text={err} />
      </Screen>
    );
  }
  return (
    <Screen>
      <Title>Order #{order.id}</Title>
      <Body>Status: {order.status}</Body>
      {(order.items || []).map((i: any) => (
        <Body key={i.id}>
          {i.product_name} x {i.quantity} ${i.line_total}
        </Body>
      ))}
      <Body>Total ${order.amount}</Body>
      {order.status !== 'Refunded' ? (
        <Button
          label="Cancel order"
          onPress={async () => {
            const d = await storeApi.cancelOrder(order.id);
            setOrder(d.order);
          }}
        />
      ) : null}
    </Screen>
  );
}

export function TrackingScreen() {
  const [id, setId] = useState('');
  const [data, setData] = useState<any>(null);
  const [err, setErr] = useState('');
  const go = async () => {
    setErr('');
    try {
      setData(await storeApi.tracking(id));
    } catch (e: any) {
      setErr(e.message);
    }
  };
  return (
    <Screen>
      <Title>Order tracking</Title>
      {err ? <ErrorText text={err} /> : null}
      <Input placeholder="Order ID" value={id} onChangeText={setId} keyboardType="number-pad" />
      <Button label="Track" onPress={go} />
      {data ? <Body>{JSON.stringify(data.order || data)}</Body> : null}
    </Screen>
  );
}

export function ProfileScreen({ navigation }: any) {
  const { user, logout, loading } = useAuth();
  if (loading) {
    return <Loading />;
  }
  if (!user) {
    return (
      <Screen>
        <Title>Account</Title>
        <Button label="Login" onPress={() => navigation.navigate('Login')} />
      </Screen>
    );
  }
  return (
    <Screen>
      <Title>Hello {user.username}</Title>
      <Button label="Edit profile" onPress={() => navigation.navigate('EditProfile')} />
      <Button label="Orders" onPress={() => navigation.navigate('Orders')} />
      <Button label="Order tracking" onPress={() => navigation.navigate('Tracking')} />
      <Button label="Downloads" onPress={() => navigation.navigate('Downloads')} />
      <Button label="Change password" onPress={() => navigation.navigate('Password')} />
      <Button label="Contact" onPress={() => navigation.navigate('Contact')} />
      <Button label="Logout" onPress={logout} />
    </Screen>
  );
}

export function EditProfileScreen({ navigation }: any) {
  const { user, refresh } = useAuth();
  const [f, setF] = useState<any>({});
  const [err, setErr] = useState('');
  useEffect(() => {
    if (user) {
      setF({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        display_name: user.profile?.display_name || '',
        mobile_number: user.profile?.mobile_number || '',
        city: user.profile?.city || '',
        address: user.profile?.address || '',
        post_code: user.profile?.post_code || '',
        country: user.profile?.country || '',
        state: user.profile?.state || '',
      });
    }
  }, [user]);
  const save = async () => {
    try {
      await storeApi.updateMe(f);
      await refresh();
      navigation.goBack();
    } catch (e: any) {
      setErr(e.message);
    }
  };
  return (
    <Screen>
      <Title>Edit profile</Title>
      {err ? <ErrorText text={err} /> : null}
      {Object.keys(f).map(k => (
        <Input key={k} placeholder={k} value={f[k]} onChangeText={t => setF({ ...f, [k]: t })} />
      ))}
      <Button label="Save changes" onPress={save} />
    </Screen>
  );
}

export function PasswordScreen() {
  const [f, setF] = useState({ old_password: '', new_password1: '', new_password2: '' });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  return (
    <Screen>
      <Title>Change Password</Title>
      {err ? <ErrorText text={err} /> : null}
      {msg ? <Body>{msg}</Body> : null}
      <Input placeholder="Old password" secureTextEntry value={f.old_password} onChangeText={t => setF({ ...f, old_password: t })} />
      <Input placeholder="New password" secureTextEntry value={f.new_password1} onChangeText={t => setF({ ...f, new_password1: t })} />
      <Input placeholder="Confirm" secureTextEntry value={f.new_password2} onChangeText={t => setF({ ...f, new_password2: t })} />
      <Button
        label="Update password"
        onPress={async () => {
          setErr('');
          try {
            const d = await storeApi.password(f);
            setMsg(d.detail || 'Updated');
          } catch (e: any) {
            setErr(e.message);
          }
        }}
      />
    </Screen>
  );
}

export function DownloadsScreen() {
  const [rows, setRows] = useState<any[]>([]);
  useEffect(() => {
    storeApi.downloads().then(d => setRows(d.results || d || [])).catch(() => {});
  }, []);
  return (
    <Screen>
      <Title>Downloads</Title>
      <FlatList data={Array.isArray(rows) ? rows : []} keyExtractor={(i, idx) => String(i.id || idx)} ListEmptyComponent={<Empty text="No downloads." />} renderItem={({ item }) => <Body>{item.product_name || item.filename || JSON.stringify(item)}</Body>} />
    </Screen>
  );
}
