import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { fetchProductById } from '../api/mockProductsAPI';
import { Product } from '../types/product';
import { RootStackParamList } from "../types/navigation";
import ProductDetailsCard from '../components/ProductDetailsCard';
import EmptyState from '../components/EmptyState';
import { useCartStore } from '../stores/cartStore';

type RouteT = RouteProp<RootStackParamList, 'ProductDetails'>;
type Nav = NativeStackNavigationProp<RootStackParamList, 'ProductDetails'>;

export default function ProductDetailsScreen() {
  // const { params } = useRoute<RouteT>();
  const { params } = useRoute<RouteProp<RootStackParamList, 'ProductDetails'>>();
  const productId = params.productId; // всегда string
  const navigation = useNavigation<Nav>();
  const add = useCartStore((s) => s.add);

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      const p = await fetchProductById(productId);
      if (alive) {
        setProduct(p ?? null);
        setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [productId]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#1e88e5" />
      </View>
    );
  }

  if (!product) {
    return <EmptyState title="Товар не найден" />;
  }

  return (
    <View style={styles.container}>
      <ProductDetailsCard product={product} />
      <View style={styles.footer}>
        <Pressable
          style={styles.buyBtn}
          onPress={() => {
            add(product);
            navigation.navigate('Cart');
          }}
        >
          <Text style={styles.buyBtnText}>Добавить в корзину</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  footer: { padding: 16, borderTopWidth: 1, borderTopColor: '#eee' },
  buyBtn: {
    backgroundColor: '#1e88e5',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  buyBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});