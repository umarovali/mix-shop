import { createProductSchema, updateProductSchema } from './products.schemas.js';

const base = { storeId: 'med', categoryId: 'med-corsets', name: ' Корсет ', sku: 'st-1', retailPrice: 2500, wholesalePrice: 1950 };

describe('products schemas', () => {
  it('новый товар: значения по умолчанию, артикул заглавными, пустые характеристики убраны', () => {
    const product = createProductSchema.parse({ ...base, specs: [{ label: '', value: '' }, { label: 'Бренд', value: 'Sibote' }] });
    expect(product).toMatchObject({
      name: 'Корсет',
      sku: 'ST-1',
      images: [],
      description: '',
      specs: [{ label: 'Бренд', value: 'Sibote' }],
      wholesaleMinQty: 1,
      inStock: true,
    });
  });

  it('новый товар без оптовой цены не проходит — обе цены обязательны', () => {
    const { wholesalePrice: _, ...withoutWholesale } = base;
    expect(createProductSchema.safeParse(withoutWholesale).success).toBe(false);
  });

  it('частичное изменение не подставляет значения по умолчанию (не затирает фото и наличие)', () => {
    expect(updateProductSchema.parse({ inStock: false })).toEqual({ inStock: false });
  });

  it('дробная или нулевая цена не проходит', () => {
    expect(updateProductSchema.safeParse({ retailPrice: 10.5 }).success).toBe(false);
    expect(updateProductSchema.safeParse({ retailPrice: 0 }).success).toBe(false);
  });
});
