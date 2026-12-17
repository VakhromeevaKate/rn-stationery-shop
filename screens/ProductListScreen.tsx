import { useEffect } from 'react';
import { FlatList, TextInput, View, Pressable, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import ProductListItem from '../components/ProductListItem';
import EmptyState from '../components/EmptyState';
import { loadProducts, setSearch, setCategory } from '../stores/productsSlice';
import { useAppDispatch, useAppSelector } from '../stores/hooks';
import {
  selectFilteredProducts,
  selectProductsStatus,
  selectProductsError,
  selectSearch,
  selectCategory,
  selectCategories,
} from '../stores/selectors';

type Nav = NativeStackNavigationProp<RootStackParamList, 'ProductList'>;

export default function ProductListScreen() {
  const navigation = useNavigation<Nav>();
  const dispatch = useAppDispatch();

  const products = useAppSelector(selectFilteredProducts);
  const status = useAppSelector(selectProductsStatus);
  const error = useAppSelector(selectProductsError);
  const search = useAppSelector(selectSearch);
  const category = useAppSelector(selectCategory);
  const categories = useAppSelector(selectCategories);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(loadProducts());
    }
  }, [status, dispatch]);

  if (status === 'loading' && products.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#1e88e5" />
        <Text style={styles.hint}>Загружаем каталог…</Text>
      </View>
    );
  }

  if (status === 'failed' && products.length === 0) {
    return <EmptyState title="Ошибка" subtitle={error ?? undefined} />;
  }

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.search}
        placeholder="Поиск по названию или бренду"
        value={search}
        onChangeText={(t) => dispatch(setSearch(t))}
      />

      <FlatList
        horizontal
        data={[null, ...categories]} // null = «Все»
        keyExtractor={(c) => c ?? 'all'}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
        renderItem={({ item }) => {
          const active = category === item;
          return (
            <Pressable
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => dispatch(setCategory(item))}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {item ?? 'Все'}
              </Text>
            </Pressable>
          );
        }}
      />

      <FlatList
        data={products}
        keyExtractor={(p) => p.id}
        renderItem={({ item }) => (
          <ProductListItem
            product={item}
            onPress={() =>
              navigation.navigate('ProductDetails', { productId: item.id })
            }
          />
        )}
        ListEmptyComponent={<EmptyState title="Ничего не найдено" />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  hint: { marginTop: 8, color: '#666' },
  search: {
    margin: 12,
    paddingHorizontal: 14,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#f2f2f2',
    fontSize: 15,
  },
  chips: { paddingHorizontal: 12, paddingBottom: 8, gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#eef3fa',
  },
  chipActive: { backgroundColor: '#1e88e5' },
  chipText: { color: '#1e88e5', fontWeight: '600' },
  chipTextActive: { color: '#fff' },
});