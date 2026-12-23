import { Toaster } from 'react-hot-toast';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { ScrollToTop } from './components/common/ScrollToTop';
import { AppProviders } from './context/AppProviders';
import { AccountLayout } from './layouts/AccountLayout';
import { AdminLayout } from './layouts/AdminLayout';
import { CustomerLayout } from './layouts/CustomerLayout';
import { AdminProtectedRoute, CustomerProtectedRoute, GuestOnlyRoute } from './routes/ProtectedRoute';

import { HomePage } from './pages/customer/HomePage';
import { ProductListingPage } from './pages/customer/ProductListingPage';
import { ProductDetailsPage } from './pages/customer/ProductDetailsPage';
import { CartPage } from './pages/customer/CartPage';
import { WishlistPage } from './pages/customer/WishlistPage';
import { ComparePage } from './pages/customer/ComparePage';
import { CheckoutPage } from './pages/customer/CheckoutPage';
import { OrderSuccessPage } from './pages/customer/OrderSuccessPage';
import { BrandsPage } from './pages/customer/BrandsPage';

import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { AdminLoginPage } from './pages/auth/AdminLoginPage';
import { UnauthorizedPage } from './pages/auth/UnauthorizedPage';
import { NotFoundPage } from './pages/auth/NotFoundPage';

import { AccountOverviewPage } from './pages/account/AccountOverviewPage';
import { AccountProfilePage } from './pages/account/AccountProfilePage';
import { AccountOrdersPage } from './pages/account/AccountOrdersPage';
import { AccountOrderDetailPage } from './pages/account/AccountOrderDetailPage';
import { AccountAddressesPage } from './pages/account/AccountAddressesPage';
import { AccountReviewsPage } from './pages/account/AccountReviewsPage';
import { AccountNotificationsPage } from './pages/account/AccountNotificationsPage';
import { AccountCouponsPage } from './pages/account/AccountCouponsPage';
import { AccountSupportPage } from './pages/account/AccountSupportPage';
import { AccountSettingsPage } from './pages/account/AccountSettingsPage';

import { Directory, Resolutions, Alerts } from './pages/admin/AdminTools';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminProductsPage } from './pages/admin/AdminProductsPage';
import { AdminCategoriesPage } from './pages/admin/AdminCategoriesPage';
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage';
import { AdminInventoryPage } from './pages/admin/AdminInventoryPage';
import { AdminCustomersPage } from './pages/admin/AdminCustomersPage';
import { AdminCouponsPage } from './pages/admin/AdminCouponsPage';
import { AdminReviewsPage } from './pages/admin/AdminReviewsPage';
import { AdminSupportPage } from './pages/admin/AdminSupportPage';
import { AdminAnalyticsPage } from './pages/admin/AdminAnalyticsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

export default function App() {
  return (
    <ErrorBoundary>
      <AppProviders>
        <BrowserRouter>
          <ScrollToTop />
          <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
          <Routes>
            <Route element={<CustomerLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/products" element={<ProductListingPage />} />
              <Route path="category/:slug" element={<ProductListingPage mode="category" />} />
              <Route
                path="category/:slug/:subcategory"
                element={<ProductListingPage mode="category" />}
              />
              <Route path="brand/:slug" element={<ProductListingPage mode="brand" />} />
              <Route path="search" element={<ProductListingPage mode="search" />} />
              <Route path="deals" element={<ProductListingPage mode="deals" />} />
              <Route path="flash-sale" element={<ProductListingPage mode="flash-sale" />} />
              <Route path="new-arrivals" element={<ProductListingPage mode="new-arrivals" />} />
              <Route path="best-sellers" element={<ProductListingPage mode="best-sellers" />} />
              <Route path="/product/:slug" element={<ProductDetailsPage />} />
              <Route path="/track-order" element={<Navigate to="/account/orders" replace />} />
              <Route path="/products/:slug" element={<ProductDetailsPage />} />
              <Route path="/brands" element={<BrandsPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/wishlist" element={<WishlistPage />} />
              <Route path="/compare" element={<ComparePage />} />

              <Route
                path="/checkout"
                element={
                  <CustomerProtectedRoute>
                    <CheckoutPage />
                  </CustomerProtectedRoute>
                }
              />
              <Route
                path="/order-success/:orderId"
                element={
                  <CustomerProtectedRoute>
                    <OrderSuccessPage />
                  </CustomerProtectedRoute>
                }
              />

              <Route
                path="/login"
                element={
                  <GuestOnlyRoute>
                    <LoginPage />
                  </GuestOnlyRoute>
                }
              />
              <Route
                path="/register"
                element={
                  <GuestOnlyRoute>
                    <RegisterPage />
                  </GuestOnlyRoute>
                }
              />
              <Route path="/unauthorized" element={<UnauthorizedPage />} />

              <Route
                path="/account"
                element={
                  <CustomerProtectedRoute>
                    <AccountLayout />
                  </CustomerProtectedRoute>
                }
              >
                <Route index element={<AccountOverviewPage />} />
                <Route path="profile" element={<AccountProfilePage />} />
                <Route path="orders" element={<AccountOrdersPage />} />
                <Route path="orders/:orderId" element={<AccountOrderDetailPage />} />
                <Route path="addresses" element={<AccountAddressesPage />} />
                <Route path="reviews" element={<AccountReviewsPage />} />
                <Route path="notifications" element={<AccountNotificationsPage />} />
                <Route path="coupons" element={<AccountCouponsPage />} />
                <Route path="support" element={<AccountSupportPage />} />
                <Route path="settings" element={<AccountSettingsPage />} />
              </Route>

              <Route path="*" element={<NotFoundPage />} />
            </Route>

            <Route
              path="/admin/login"
              element={
                <GuestOnlyRoute>
                  <AdminLoginPage />
                </GuestOnlyRoute>
              }
            />

            <Route
              path="/admin"
              element={
                <AdminProtectedRoute>
                  <AdminLayout />
                </AdminProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboardPage />} />
              <Route path="products" element={<AdminProductsPage />} />
              <Route path="categories" element={<AdminCategoriesPage />} />
              <Route path="orders" element={<AdminOrdersPage />} />
              <Route path="orders/:orderId" element={<AdminOrdersPage />} />
              {['brands', 'sellers', 'subcategories', 'promotions', 'banners'].map((kind) => (
                <Route key={kind} path={kind} element={<Directory key={kind} kind={kind} />} />
              ))}
              <Route path="returns" element={<Resolutions />} />
              <Route path="refunds" element={<Resolutions refundsMode />} />
              <Route path="notifications" element={<Alerts />} />
              <Route path="inventory" element={<AdminInventoryPage />} />
              <Route path="customers" element={<AdminCustomersPage />} />
              <Route path="coupons" element={<AdminCouponsPage />} />
              <Route path="reviews" element={<AdminReviewsPage />} />
              <Route path="support" element={<AdminSupportPage />} />
              <Route path="analytics" element={<AdminAnalyticsPage />} />
              <Route path="settings" element={<AdminSettingsPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AppProviders>
    </ErrorBoundary>
  );
}
