import 'react-native-gesture-handler';
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar, Text } from 'react-native';
import { AuthProvider, useAuth } from './src/AuthContext';
import { colors } from './src/theme';
import { Loading } from './src/ui';
import { ForgotScreen, LoginScreen, RegisterScreen } from './src/screens/AuthScreens';
import { CategoriesScreen, HomeScreen, ProductScreen, ShopScreen } from './src/screens/ShopScreens';
import { CartScreen, CheckoutScreen, SuccessScreen } from './src/screens/CartScreens';
import {
  DownloadsScreen,
  EditProfileScreen,
  OrderDetailScreen,
  OrdersScreen,
  PasswordScreen,
  ProfileScreen,
  TrackingScreen,
} from './src/screens/AccountScreens';
import { BlogScreen, ContactScreen, PostScreen, VendorDetailScreen, VendorsScreen } from './src/screens/ContentScreens';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function HomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerTintColor: colors.forest }}>
      <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Nest' }} />
      <Stack.Screen name="Shop" component={ShopScreen} />
      <Stack.Screen name="Product" component={ProductScreen} />
      <Stack.Screen name="VendorDetail" component={VendorDetailScreen} />
    </Stack.Navigator>
  );
}

function ShopStack() {
  return (
    <Stack.Navigator screenOptions={{ headerTintColor: colors.forest }}>
      <Stack.Screen name="ShopHome" component={ShopScreen} options={{ title: 'Shop' }} />
      <Stack.Screen name="Product" component={ProductScreen} />
    </Stack.Navigator>
  );
}

function CartStack() {
  return (
    <Stack.Navigator screenOptions={{ headerTintColor: colors.forest }}>
      <Stack.Screen name="CartHome" component={CartScreen} options={{ title: 'Cart' }} />
      <Stack.Screen name="Checkout" component={CheckoutScreen} />
      <Stack.Screen name="Success" component={SuccessScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
    </Stack.Navigator>
  );
}

function AccountStack() {
  const { user } = useAuth();
  return (
    <Stack.Navigator screenOptions={{ headerTintColor: colors.forest }}>
      <Stack.Screen name="Profile" component={ProfileScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="Forgot" component={ForgotScreen} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} />
      <Stack.Screen name="Password" component={PasswordScreen} />
      <Stack.Screen name="Orders" component={OrdersScreen} />
      <Stack.Screen name="OrderDetail" component={OrderDetailScreen} />
      <Stack.Screen name="Tracking" component={TrackingScreen} />
      <Stack.Screen name="Downloads" component={DownloadsScreen} />
      <Stack.Screen name="Contact" component={ContactScreen} />
      {user ? null : null}
    </Stack.Navigator>
  );
}

function ExploreStack() {
  return (
    <Stack.Navigator screenOptions={{ headerTintColor: colors.forest }}>
      <Stack.Screen name="Categories" component={CategoriesScreen} />
      <Stack.Screen name="Shop" component={ShopScreen} />
      <Stack.Screen name="Vendors" component={VendorsScreen} />
      <Stack.Screen name="VendorDetail" component={VendorDetailScreen} />
      <Stack.Screen name="Blog" component={BlogScreen} />
      <Stack.Screen name="Post" component={PostScreen} />
      <Stack.Screen name="Product" component={ProductScreen} />
    </Stack.Navigator>
  );
}

function Tabs() {
  const icons: Record<string, string> = { HomeTab: '⌂', ShopTab: '▣', ExploreTab: '▦', CartTab: '🛒', AccountTab: '☺' }
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.forest,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { backgroundColor: colors.white, borderTopColor: colors.border },
        tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 16 }}>{icons[route.name] || '•'}</Text>,
      })}>
      <Tab.Screen name="HomeTab" component={HomeStack} options={{ title: 'Home' }} />
      <Tab.Screen name="ShopTab" component={ShopStack} options={{ title: 'Shop' }} />
      <Tab.Screen name="ExploreTab" component={ExploreStack} options={{ title: 'Explore' }} />
      <Tab.Screen name="CartTab" component={CartStack} options={{ title: 'Cart' }} />
      <Tab.Screen name="AccountTab" component={AccountStack} options={{ title: 'Account' }} />
    </Tab.Navigator>
  );
}

function Root() {
  const { loading } = useAuth();
  if (loading) {
    return <Loading />;
  }
  return <Tabs />;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" backgroundColor={colors.cream} />
      <AuthProvider>
        <NavigationContainer>
          <Root />
        </NavigationContainer>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
