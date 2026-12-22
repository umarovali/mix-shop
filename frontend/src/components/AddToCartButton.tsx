import { Button } from '@mui/material';
import AddShoppingCartRounded from '@mui/icons-material/AddShoppingCartRounded';
import QuantityControl from './QuantityControl';
import { useCartLine, useCartStore } from '../store/cart';
import { getMinQty } from '../utils/format';
import type { Product } from '../types';

interface Props {
  product: Product;
  /** комментарий покупателя: товар с другим комментарием — отдельная строка корзины */
  note?: string;
  size?: 'small' | 'medium' | 'large';
  fullWidth?: boolean;
}

/** «В корзину» → после добавления превращается в счётчик количества этой строки корзины. */
export default function AddToCartButton({ product, note = '', size = 'medium', fullWidth }: Props) {
  const line = useCartLine(product.id, note);
  const add = useCartStore((s) => s.add);
  const setQty = useCartStore((s) => s.setQty);
  const min = getMinQty(product);

  if (!product.inStock) {
    return (
      <Button variant="outlined" disabled size={size} fullWidth={fullWidth}>
        Нет в наличии
      </Button>
    );
  }

  if (line) {
    return (
      <QuantityControl
        value={line.qty}
        min={min}
        onChange={(v) => setQty(line.id, v)}
        size={size}
        fullWidth={fullWidth}
      />
    );
  }

  return (
    <Button
      variant="contained"
      size={size}
      fullWidth={fullWidth}
      startIcon={<AddShoppingCartRounded />}
      onClick={() => add(product.id, min, note)}
    >
      В корзину
    </Button>
  );
}
