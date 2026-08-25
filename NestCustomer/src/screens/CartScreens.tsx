import React, { useEffect, useState } from 'react';
import { FlatList, Linking, Text, View } from 'react-native';
import { storeApi } from '../api';
import { useAuth } from '../AuthContext';
import { Body, Button, Empty, ErrorText, Input, Loading, Screen, Title } from '../ui';

export function CartScreen({ navigation }: any) {
  const [cart, setCart] = useState<any>(null);
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');
  const load = () => storeApi.cart().then(setCart).catch(e => setErr(e.message));
  useEffect(() => {
    load();
  }, []);
  if (!cart && !err) {
    return <Loading />;
  }
  const items = cart?.cart?.items || [];
  const change = async (id: number, quantity: number) => {
    await storeApi.updateCart({ item_id: id, quantity });
    load();
  };
  return (
    <Screen>
      <Title>Your Cart</Title>
      {err ? <ErrorText text={err} /> : null}
      <FlatList
        data={items}
        keyExtractor={i => String(i.id)}
        ListEmptyComponent={<Empty text="Your cart is empty" />}
        renderItem={({ item }) => (
          <View style={{ backgroundColor: '#fff', padding: 12, marginBottom: 8, borderRadius: 12, borderWidth: 1, borderColor: '#ECECEC' }}>
            <Text>{item.product_name}</Text>
            <Text>
              ${item.price} × {item.quantity} = ${item.line_total}
            </Text>
            <Button label="+" onPress={() => change(item.id, item.quantity + 1)} />
            <Button label="-" onPress={() => change(item.id, Math.max(1, item.quantity - 1))} />
            <Button label="Remove" onPress={async () => { await storeApi.removeItem(item.id); load(); }} />
          </View>
        )}
        ListFooterComponent={
          items.length ? (
            <>
              <Body>Shipping ${cart?.shipping || 0}</Body>
              <Body>Total ${cart?.cart?.amount}</Body>
              <Input placeholder="Coupon" value={code} onChangeText={setCode} />
              <Button label="Apply coupon" onPress={async () => { await storeApi.coupon(code); load(); }} />
              <Button label="Checkout" onPress={() => navigation.navigate('Checkout')} />
            </>
          ) : null
        }
      />
    </Screen>
  );
}

export function CheckoutScreen({ navigation }: any) {
  const { user } = useAuth();
  const [cart, setCart] = useState<any>(null);
  const [err, setErr] = useState('');
  const [form, setF] = useState({
    first_name: '',
    last_name: '',
    email_address: '',
    phone: '',
    street: '',
    city: '',
    ZIP: '',
    country: 'US',
    state: '',
  });
  useEffect(() => {
    storeApi.cart().then(setCart).catch(e => setErr(e.message));
    if (user) {
      setF({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        email_address: user.email || '',
        phone: user.profile?.mobile_number || '',
        street: user.profile?.address || '',
        city: user.profile?.city || '',
        ZIP: user.profile?.post_code || '',
        country: user.profile?.country || 'US',
        state: user.profile?.state || '',
      });
    }
  }, [user]);
  if (!user) {
    return (
      <Screen>
        <Title>Please login to checkout</Title>
        <Button label="Login" onPress={() => navigation.navigate('Login')} />
      </Screen>
    );
  }
  const pay = async (method: string) => {
    setErr('');
    try {
      await storeApi.billing({ ...form, payment_method: method });
      if (method === 'cash') {
        await storeApi.cash();
      } else if (method === 'balance') {
        await storeApi.balance();
      } else if (method === 'stripe') {
        const s = await storeApi.stripe({ success_base: 'nestcustomer://order/success' });
        if (s.url) {
          await Linking.openURL(s.url);
        }
      } else if (method === 'razorpay') {
        await storeApi.razorpay();
      } else if (method === 'paypal') {
        await storeApi.paypal();
      } else if (method === 'paymob') {
        await storeApi.paymob();
      } else if (method === 'fatoorah') {
        await storeApi.fatoorah();
      }
      navigation.replace('Success');
    } catch (e: any) {
      setErr(e.message);
    }
  };
  const payments = cart?.payments || {};
  return (
    <Screen>
      <FlatList
        data={Object.keys(form)}
        keyExtractor={k => k}
        ListHeaderComponent={
          <>
            <Title>Checkout</Title>
            {err ? <ErrorText text={err} /> : null}
            <Body>Total ${cart?.cart?.amount} · Wallet ${cart?.balance || 0}</Body>
          </>
        }
        renderItem={({ item: k }) => (
          <Input placeholder={k.replace('_', ' ')} value={(form as any)[k]} onChangeText={t => setF({ ...form, [k]: t })} />
        )}
        ListFooterComponent={
          <>
            <Button label="Cash on delivery" onPress={() => pay('cash')} />
            <Button label="Pay with wallet" onPress={() => pay('balance')} />
            {payments.stripe ? <Button label="Pay with Stripe" onPress={() => pay('stripe')} /> : null}
            {payments.razorpay ? <Button label="Pay with Razorpay" onPress={() => pay('razorpay')} /> : null}
            {payments.paypal ? <Button label="Pay with PayPal" onPress={() => pay('paypal')} /> : null}
            {payments.paymob ? <Button label="Pay with Paymob" onPress={() => pay('paymob')} /> : null}
            {payments.fatoorah ? <Button label="Pay with MyFatoorah" onPress={() => pay('fatoorah')} /> : null}
          </>
        }
      />
    </Screen>
  );
}

export function SuccessScreen({ navigation }: any) {
  return (
    <Screen>
      <Title>Order placed</Title>
      <Body>Congratulations, you have made your order.</Body>
      <Button label="View orders" onPress={() => navigation.navigate('Orders')} />
      <Button label="Home" onPress={() => navigation.navigate('HomeTab')} />
    </Screen>
  );
}
