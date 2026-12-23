import { AuthProvider } from './AuthContext';
import { CartProvider } from './CartContext';
import { CategoryProvider } from './CategoryContext';
import { CouponProvider } from './CouponContext';
import { InventoryProvider } from './InventoryContext';
import { NotificationProvider } from './NotificationContext';
import { OrderProvider } from './OrderContext';
import { ProductProvider } from './ProductContext';
import { ReviewProvider } from './ReviewContext';
import { SettingsProvider } from './SettingsContext';
import { SupportProvider } from './SupportContext';
import { UIProvider } from './UIContext';
import { WishlistProvider } from './WishlistContext';

export function AppProviders({ children }) {
  return (
    <SettingsProvider>
      <NotificationProvider>
        <AuthProvider>
          <CategoryProvider>
            <ProductProvider>
              <InventoryProvider>
                <CouponProvider>
                  <ReviewProvider>
                    <CartProvider>
                      <WishlistProvider>
                        <OrderProvider>
                          <SupportProvider>
                            <UIProvider>{children}</UIProvider>
                          </SupportProvider>
                        </OrderProvider>
                      </WishlistProvider>
                    </CartProvider>
                  </ReviewProvider>
                </CouponProvider>
              </InventoryProvider>
            </ProductProvider>
          </CategoryProvider>
        </AuthProvider>
      </NotificationProvider>
    </SettingsProvider>
  );
}
