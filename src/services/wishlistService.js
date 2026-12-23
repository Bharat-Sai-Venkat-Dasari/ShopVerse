export const wishlistService = {
  toggleProduct(list = [], product) {
    const exists = list.some((item) => item.productId === product.id);
    if (exists) {
      return {
        added: false,
        items: list.filter((item) => item.productId !== product.id),
      };
    }
    return {
      added: true,
      items: [
        {
          productId: product.id,
          priceWhenAdded: Number(product.price),
          addedAt: new Date().toISOString(),
        },
        ...list,
      ],
    };
  },
};
