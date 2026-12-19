import * as Yup from 'yup';

export const ProductSchema = Yup.object({
  id: Yup.string(),
  title: Yup.string().required().default(''),
  description: Yup.string().default(''),
  price: Yup.number().positive().required().defined().default(0),
  image: Yup.string().url(),
});

export const AvailableProductSchema = ProductSchema.shape({
  count: Yup.number().integer().min(0).required().defined().default(0),
});

// yup 0.32 infers every key as required; `image` is optional for products.
type WithOptionalImage<T extends { image?: string }> = Omit<T, 'image'> &
  Partial<Pick<T, 'image'>>;

export type Product = WithOptionalImage<Yup.InferType<typeof ProductSchema>>;
export type AvailableProduct = WithOptionalImage<
  Yup.InferType<typeof AvailableProductSchema>
>;
