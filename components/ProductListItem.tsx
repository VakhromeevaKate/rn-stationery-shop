import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Product } from '../types/product';
import { useCartStore } from '../stores/cartStore';
import { colors, spacing, radii, typography, buttonSizes } from '../theme/theme';
import { centeredButton, rowCard } from '../theme/styles-layout';

interface Props {
  product: Product;
  onPress: () => void;
}

export default function ProductListItem({ product, onPress }: Props) {
  const add = useCartStore((s) => s.add);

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
  },
  addBtnText: {
    color: colors.surface,
    ...typography.h2,
  },
});