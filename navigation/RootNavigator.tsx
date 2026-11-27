import { createNavigationContainerRef, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import ProductListScreen from '../screens/ProductListScreen';
import ProductDetailsScreen from '../screens/ProductDetailsScreen';
import CartScreen from '../screens/CartScreen';
import HeaderCartButton from '../components/HeaderCartButton';
import LogoutButton from '../components/LogoutButton';
import { ActivityIndicator, View } from 'react-native';
import * as Linking from 'expo-linking';

const linking = {
  prefixes: [
    Linking.createURL('/'),   // автоматически: exp://... или stationeryshop://
    'stationeryshop://',       // явный fallback
  ],
  config: {
    screens: {
      ProductList: 'catalog',
      ProductDetails: {
        path: 'product/:productId',
        parse: {
          productId: (id: string) => id, // оставляем строкой — так проще
        },
      },
      Cart: 'cart',
    },
  },
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export const navigationRef = createNavigationContainerRef<RootStackParamList>();

export default function RootNavigator() {
  return (
    <NavigationContainer ref={navigationRef} linking={linking} fallback={<ActivityIndicator />}>
      <Stack.Navigator>
        <Stack.Screen
          name="ProductList"
          component={ProductListScreen}
          options={{
            title: 'Канцтовары',
            headerRight: () => <View style={{display: 'flex', flexDirection: 'row', gap: '12px', alignItems: 'center'}}>
              <LogoutButton />
              <HeaderCartButton />
            </View>,
          }}
        />
        <Stack.Screen
          name="ProductDetails"
          component={ProductDetailsScreen}
          options={{
            title: 'Товар',
            headerRight: () => <View style={{display: 'flex', flexDirection: 'row', gap: '12px', alignItems: 'center'}}>
              <LogoutButton />
              <HeaderCartButton />
            </View>,
          }}
        />
        <Stack.Screen
          name="Cart"
          component={CartScreen}
          options={{ title: 'Корзина' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}