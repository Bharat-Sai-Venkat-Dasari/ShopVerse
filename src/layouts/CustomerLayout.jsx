import { Outlet } from 'react-router-dom';
import { DeliveryLocationModal } from '../components/common/DeliveryLocationModal';
import { Footer } from '../components/navigation/Footer';
import { Header } from '../components/navigation/Header';
import { MobileBottomNav } from '../components/navigation/MobileBottomNav';
import { QuickViewModal } from '../components/products/QuickViewModal';

export function CustomerLayout() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <main id="main-content" className="flex-grow-1">
        <Outlet />
      </main>
      <Footer />
      <MobileBottomNav />
      <QuickViewModal />
      <DeliveryLocationModal />
    </div>
  );
}
