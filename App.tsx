import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import RootNavigator from './navigation/RootNavigator';
import { navigationRef } from './navigation/RootNavigator';
import * as Notifications from 'expo-notifications';

import { ActivityIndicator, View } from 'react-native';
import { AuthProvider, useAuth } from './auth/AuthContext';
import AuthScreen from './screens/AuthScreen';
import { useEffect } from 'react';

import { Provider } from 'react-redux';
import { store } from './stores/store';

export default function App() {
  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data;
  
      // Навигация возможна только когда контейнер готов
      if (navigationRef.isReady() && data?.screen === 'ProductDetails') {
        navigationRef.navigate('ProductDetails', {
          productId: String(data.productId),
        });
      } else if (navigationRef.isReady() && data?.screen === 'Cart') {
        navigationRef.navigate('Cart');
      }
    });
  
    return () => sub.remove();
  }, []);

  function Gate() {
    const { token, isLoading } = useAuth();
  
    if (isLoading) {
      return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" />
        </View>
      );
    }
  
    // Нет токена → только AuthScreen, вне NavigationContainer.
    return token ? <RootNavigator /> : <AuthScreen />;
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Provider store={store}>
        <AuthProvider>
          <Gate />
        </AuthProvider>
      </Provider>
    </SafeAreaProvider>
  );
}
