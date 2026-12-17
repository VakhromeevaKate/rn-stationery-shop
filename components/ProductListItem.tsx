import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Product } from '../types/product';
import { useCartStore } from '../stores/cartStore';
import { colors, spacing, radii, typography, buttonSizes } from '../theme/theme';
import { centeredButton, rowCard } from '../theme/styles-layout';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../stores/hooks';
import { toggleFavorite } from '../stores/productsSlice';
import { selectFavorites } from '../stores/selectors'; 


interface Props {
  product: Product;
  onPress: () => void;
}

export default function ProductListItem({ product, onPress }: Props) {
  const add = useCartStore((s) => s.add);
  const dispatch = useAppDispatch();
  const favorites = useAppSelector(selectFavorites);
  const isFavorite = favorites.includes(product.id);

  return (
    <Pressable style={styles.card} onPress={onPress}>
      <Image source={{ uri: product.image_url }} style={styles.image} />
      <View style={styles.info}>
        <Text style={styles.brand}>{product.brand}</Text>
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>
        <Text style={styles.price}>{product.price} ₽</Text>
      </View>
      <Pressable
        onPress={(e) => {
          e.stopPropagation();
          dispatch(toggleFavorite(product.id));
        }}
        hitSlop={8}
      >
        <Ionicons
          name={isFavorite ? 'heart' : 'heart-outline'}
          size={22}
          color={isFavorite ? '#e53935' : '#888'}
        />
      </Pressable>
      {/* stopPropagation: чтобы тап по кнопке не открывал экран товара */}
      <Pressable
        style={styles.addBtn}
        onPress={(e) => {
          e.stopPropagation();
          add(product);
        }}
      >
        <Text style={styles.addBtnText}>+</Text>
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    ...rowCard,
    padding: spacing.md,
    marginHorizontal: spacing.md,
    marginVertical: spacing.sm,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
  }, 
  image: {
    width: 64,
    height: 64,
    borderRadius: radii.sm,
    backgroundColor: colors.background,
  },
  info: {
    flex: 1,
    marginLeft: spacing.md,
  },
  brand: {
    ...typography.body,
    color: colors.textSecondary,
    textTransform: 'uppercase' },
  name: {
    ...typography.body,
    marginVertical: spacing.xs
  },
  price: {
    ...typography.h2,
    color: colors.primary,
  },
  addBtn: {
    ...centeredButton,
    width: buttonSizes.sm,
    height: buttonSizes.sm,
    borderRadius: radii.full,
    backgroundColor: colors.primary,
    marginLeft: 12,
  },
  addBtnText: {
    color: colors.surface,
    ...typography.h2,
  },
});