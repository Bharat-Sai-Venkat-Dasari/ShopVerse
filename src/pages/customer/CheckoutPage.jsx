import { useMemo, useState } from 'react';
import { Check, CreditCard, MapPin, Plus, ShieldCheck, Truck } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { EmptyState } from '../../components/common/EmptyState';
import { SafeImage } from '../../components/common/SafeImage';
import {
  useAuth,
  useCart,
  useCoupons,
  useDocumentTitle,
  useOrders,
  useSettings,
} from '../../hooks';
import { deliveryService } from '../../services/deliveryService';
import { PAYMENT_METHODS } from '../../services/paymentService';
import { pricingService } from '../../services/pricingService';
import { formatINR } from '../../utils/format';
import { isValidIndianMobile, isValidPinCode } from '../../utils/validators';

const EMPTY_ADDRESS = {
  fullName: '',
  mobile: '',
  pinCode: '',
  state: '',
  city: '',
  houseNo: '',
  street: '',
  area: '',
  landmark: '',
  type: 'Home',
  isDefault: false,
};

export function CheckoutPage() {
  useDocumentTitle('Secure Checkout (Simulated)');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isBuyNow = searchParams.get('mode') === 'buynow';

  const { currentUser, saveAddress } = useAuth();
  const { selectedItems, buyNowItem, appliedCoupon, setAppliedCoupon } = useCart();
  const { coupons } = useCoupons();
  const { orders, placeOrder } = useOrders();
  const { settings } = useSettings();

  const checkoutItems = useMemo(() => {
    if (isBuyNow) return buyNowItem ? [buyNowItem] : [];
    return selectedItems;
  }, [buyNowItem, isBuyNow, selectedItems]);

  const savedAddresses = currentUser?.addresses || [];
  const defaultAddr = savedAddresses.find((a) => a.isDefault) || savedAddresses[0] || null;

  const [selectedAddressId, setSelectedAddressId] = useState(defaultAddr?.id || '');
  const [showAddrForm, setShowAddrForm] = useState(savedAddresses.length === 0);
  const [addrForm, setAddrForm] = useState(EMPTY_ADDRESS);
  const [deliveryMode, setDeliveryMode] = useState('standard');
  const [couponCode, setCouponCode] = useState(isBuyNow ? '' : appliedCoupon || '');
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [paymentOption, setPaymentOption] = useState(PAYMENT_METHODS[0].options[0]);
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [isPlacing, setIsPlacing] = useState(false);

  const selectedAddress =
    savedAddresses.find((a) => a.id === selectedAddressId) || defaultAddr || null;

  const deliveryCheck = useMemo(
    () =>
      selectedAddress
        ? deliveryService.checkPinCode(selectedAddress.pinCode)
        : deliveryService.checkPinCode('560034'),
    [selectedAddress]
  );

  const pricing = useMemo(
    () =>
      pricingService.calculateSummary({
        items: checkoutItems,
        couponCode,
        coupons,
        orders,
        customerId: currentUser?.id || null,
        deliveryMode,
        settings,
      }),
    [checkoutItems, couponCode, coupons, currentUser, deliveryMode, orders, settings]
  );

  if (checkoutItems.length === 0) {
    return (
      <div className="nc-container py-5">
        <EmptyState
          title="No items ready for checkout"
          description="Select items in your Shopping Cart or click Buy Now on any product page."
          actionLabel="Go to Shopping Cart"
          actionTo="/cart"
        />
      </div>
    );
  }

  const handleSaveAddress = (e) => {
    e.preventDefault();
    if (addrForm.fullName.trim().length < 2) {
      toast.error('Please enter recipient full name.');
      return;
    }
    if (!isValidIndianMobile(addrForm.mobile)) {
      toast.error('Enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (!isValidPinCode(addrForm.pinCode)) {
      toast.error('Enter a valid 6-digit Indian PIN code.');
      return;
    }
    if (!addrForm.houseNo.trim() || !addrForm.street.trim() || !addrForm.city.trim() || !addrForm.state.trim()) {
      toast.error('Complete house no., street, city, and state fields.');
      return;
    }

    const res = saveAddress(addrForm);
    if (res.ok) {
      setSelectedAddressId(res.address.id);
      setShowAddrForm(false);
      setAddrForm(EMPTY_ADDRESS);
      toast.success('Address saved and selected!');
    }
  };

  const handlePlaceOrder = async () => {
    if (isPlacing) return;
    if (!selectedAddress) {
      toast.error('Please select or save a delivery address.');
      return;
    }
    setIsPlacing(true);
    try {
      const est =
        deliveryMode === 'express' && deliveryCheck.expressAvailable
          ? `Express by ${deliveryCheck.expressDate} (Simulated)`
          : `Standard by ${deliveryCheck.standardDate} (Simulated)`;

      const res = await placeOrder({
        items: checkoutItems,
        address: selectedAddress,
        couponCode: pricing.couponCode,
        deliveryMode,
        deliveryEstimate: est,
        paymentMethod,
        paymentOption,
        simulatePaymentFailure: simulateFailure,
        isBuyNow,
      });

      if (!res.ok) {
        toast.error(res.error);
        return;
      }

      toast.success(`Order ${res.order.id} placed successfully!`);
      navigate(`/order-success/${res.order.id}`, { replace: true });
    } finally {
      setIsPlacing(false);
    }
  };

  const activePayObj = PAYMENT_METHODS.find((m) => m.id === paymentMethod) || PAYMENT_METHODS[0];

  return (
    <div className="nc-container py-4">
      <Breadcrumbs items={[{ label: 'Cart', to: '/cart' }, { label: 'Checkout' }]} />
      <h1 className="h3 fw-bold mb-1">Checkout</h1>
      <p className="text-secondary small mb-4">
        Simulated multi-step checkout workflow — no real payments or credentials are collected.
      </p>

      <div className="row g-4">
        <div className="col-lg-8 d-flex flex-column gap-4">
          {/* Step 1: Account Confirmation */}
          <div className="nc-card p-3 p-md-4">
            <div className="d-flex align-items-center justify-content-between">
              <div className="d-flex align-items-center gap-2">
                <span className="badge bg-primary rounded-pill">Step 1</span>
                <h2 className="h6 fw-bold mb-0">Account Confirmation</h2>
              </div>
              <Check size={18} className="text-success" />
            </div>
            <div className="small text-secondary mt-2">
              Signed in as <strong className="text-dark">{currentUser?.name}</strong> ({currentUser?.email})
            </div>
          </div>

          {/* Step 2: Delivery Address */}
          <div className="nc-card p-3 p-md-4">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <div className="d-flex align-items-center gap-2">
                <span className="badge bg-primary rounded-pill">Step 2</span>
                <h2 className="h6 fw-bold mb-0">Delivery Address</h2>
              </div>
              <button
                type="button"
                className="nc-btn nc-btn-outline nc-btn-sm"
                onClick={() => setShowAddrForm((v) => !v)}
              >
                <Plus size={14} /> {showAddrForm ? 'Cancel' : 'Add New Address'}
              </button>
            </div>

            {savedAddresses.length > 0 && !showAddrForm && (
              <div className="row g-2">
                {savedAddresses.map((addr) => {
                  const isSel = selectedAddress?.id === addr.id;
                  return (
                    <div key={addr.id} className="col-md-6">
                      <label
                        className={`d-block p-3 rounded border h-100 cursor-pointer ${
                          isSel ? 'border-primary bg-primary bg-opacity-10' : ''
                        }`}
                      >
                        <div className="d-flex justify-content-between align-items-center mb-1">
                          <span className="fw-bold small d-flex align-items-center gap-2">
                            <input
                              type="radio"
                              name="checkoutAddress"
                              checked={isSel}
                              onChange={() => setSelectedAddressId(addr.id)}
                            />
                            {addr.fullName}
                          </span>
                          <span className="badge bg-light text-dark border">{addr.type}</span>
                        </div>
                        <div className="small text-secondary">
                          {addr.houseNo}, {addr.street}, {addr.area}
                          <br />
                          {addr.city}, {addr.state} — <strong>{addr.pinCode}</strong>
                          <br />
                          Mobile: {addr.mobile}
                        </div>
                      </label>
                    </div>
                  );
                })}
              </div>
            )}

            {showAddrForm && (
              <form onSubmit={handleSaveAddress} className="row g-3 mt-1">
                <div className="col-md-6">
                  <label className="nc-form-label">Full Name *</label>
                  <input
                    type="text"
                    className="nc-input"
                    value={addrForm.fullName}
                    onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
                  />
                </div>
                <div className="col-md-6">
                  <label className="nc-form-label">10-Digit Mobile *</label>
                  <input
                    type="tel"
                    maxLength={10}
                    className="nc-input"
                    value={addrForm.mobile}
                    onChange={(e) => setAddrForm({ ...addrForm, mobile: e.target.value.replace(/\D/g, '') })}
                  />
                </div>
                <div className="col-md-4">
                  <label className="nc-form-label">PIN Code *</label>
                  <input
                    type="text"
                    maxLength={6}
                    className="nc-input"
                    value={addrForm.pinCode}
                    onChange={(e) => {
                      const p = e.target.value.replace(/\D/g, '');
                      const info = p.length === 6 ? deliveryService.checkPinCode(p) : null;
                      setAddrForm({
                        ...addrForm,
                        pinCode: p,
                        city: info?.serviceable && !info.city.startsWith('Zone') ? info.city : addrForm.city,
                        state: info?.serviceable ? info.state : addrForm.state,
                      });
                    }}
                  />
                </div>
                <div className="col-md-4">
                  <label className="nc-form-label">City *</label>
                  <input
                    type="text"
                    className="nc-input"
                    value={addrForm.city}
                    onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                  />
                </div>
                <div className="col-md-4">
                  <label className="nc-form-label">State *</label>
                  <input
                    type="text"
                    className="nc-input"
                    value={addrForm.state}
                    onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                  />
                </div>
                <div className="col-md-6">
                  <label className="nc-form-label">House / Flat No. *</label>
                  <input
                    type="text"
                    className="nc-input"
                    value={addrForm.houseNo}
                    onChange={(e) => setAddrForm({ ...addrForm, houseNo: e.target.value })}
                  />
                </div>
                <div className="col-md-6">
                  <label className="nc-form-label">Street / Road *</label>
                  <input
                    type="text"
                    className="nc-input"
                    value={addrForm.street}
                    onChange={(e) => setAddrForm({ ...addrForm, street: e.target.value })}
                  />
                </div>
                <div className="col-md-5">
                  <label className="nc-form-label">Area / Locality</label>
                  <input
                    type="text"
                    className="nc-input"
                    value={addrForm.area}
                    onChange={(e) => setAddrForm({ ...addrForm, area: e.target.value })}
                  />
                </div>
                <div className="col-md-4">
                  <label className="nc-form-label">Landmark</label>
                  <input
                    type="text"
                    className="nc-input"
                    value={addrForm.landmark}
                    onChange={(e) => setAddrForm({ ...addrForm, landmark: e.target.value })}
                  />
                </div>
                <div className="col-md-3">
                  <label className="nc-form-label">Address Type</label>
                  <select
                    className="nc-select"
                    value={addrForm.type}
                    onChange={(e) => setAddrForm({ ...addrForm, type: e.target.value })}
                  >
                    <option value="Home">Home</option>
                    <option value="Work">Work</option>
                  </select>
                </div>
                <div className="col-12">
                  <button type="submit" className="nc-btn nc-btn-primary">
                    Save & Use This Address
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Step 3: Delivery Options */}
          <div className="nc-card p-3 p-md-4">
            <div className="d-flex align-items-center gap-2 mb-3">
              <span className="badge bg-primary rounded-pill">Step 3</span>
              <h2 className="h6 fw-bold mb-0">Delivery Options (Simulated Logistics)</h2>
            </div>

            <div className="row g-3">
              <div className="col-md-6">
                <label
                  className={`d-block p-3 rounded border cursor-pointer h-100 ${
                    deliveryMode === 'standard' ? 'border-primary bg-primary bg-opacity-10' : ''
                  }`}
                >
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <span className="fw-bold small d-flex align-items-center gap-2">
                      <input
                        type="radio"
                        name="deliveryMode"
                        checked={deliveryMode === 'standard'}
                        onChange={() => setDeliveryMode('standard')}
                      />
                      <Truck size={15} /> Standard Delivery
                    </span>
                    <span className="fw-bold small text-success">
                      {pricing.subtotal >= settings.freeDeliveryThreshold
                        ? 'FREE'
                        : formatINR(settings.standardDeliveryCharge)}
                    </span>
                  </div>
                  <div className="small text-secondary">
                    Estimated by {deliveryCheck.standardDate || '3–5 days'}
                  </div>
                </label>
              </div>

              <div className="col-md-6">
                <label
                  className={`d-block p-3 rounded border cursor-pointer h-100 ${
                    deliveryMode === 'express' ? 'border-primary bg-primary bg-opacity-10' : ''
                  } ${!deliveryCheck.expressAvailable ? 'opacity-50' : ''}`}
                >
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <span className="fw-bold small d-flex align-items-center gap-2">
                      <input
                        type="radio"
                        name="deliveryMode"
                        disabled={!deliveryCheck.expressAvailable}
                        checked={deliveryMode === 'express'}
                        onChange={() => setDeliveryMode('express')}
                      />
                      <MapPin size={15} /> Express Delivery (Demo)
                    </span>
                    <span className="fw-bold small">{formatINR(settings.expressDeliveryCharge || 99)}</span>
                  </div>
                  <div className="small text-secondary">
                    {deliveryCheck.expressAvailable
                      ? `Priority by ${deliveryCheck.expressDate}`
                      : 'Unavailable for selected PIN'}
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Step 4: Order Review */}
          <div className="nc-card p-3 p-md-4">
            <div className="d-flex align-items-center gap-2 mb-3">
              <span className="badge bg-primary rounded-pill">Step 4</span>
              <h2 className="h6 fw-bold mb-0">Order Review ({checkoutItems.length} item(s))</h2>
            </div>

            <div className="d-flex flex-column gap-2">
              {checkoutItems.map((item) => (
                <div
                  key={`${item.productId}-${item.variantId || 'def'}`}
                  className="d-flex align-items-center gap-3 border rounded p-2"
                >
                  <SafeImage
                    src={item.thumbnail}
                    alt={item.name}
                    style={{ width: 56, height: 56, objectFit: 'contain' }}
                  />
                  <div className="flex-grow-1 min-w-0">
                    <div className="fw-semibold small text-truncate">{item.name}</div>
                    <div className="text-secondary" style={{ fontSize: '12px' }}>
                      {item.variantLabel} · Qty: {item.quantity}
                    </div>
                  </div>
                  <div className="fw-bold small">
                    {formatINR(item.unitPrice * item.quantity)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Step 5: Payment Simulation */}
          <div className="nc-card p-3 p-md-4">
            <div className="d-flex align-items-center gap-2 mb-2">
              <span className="badge bg-primary rounded-pill">Step 5</span>
              <h2 className="h6 fw-bold mb-0 d-flex align-items-center gap-2">
                <CreditCard size={16} /> Payment Simulation
              </h2>
            </div>
            <p className="small text-secondary mb-3">
              Choose a pre-configured demo payment method. Do not enter real card numbers, CVVs, or UPI PINs.
            </p>

            <div className="row g-2 mb-3">
              {PAYMENT_METHODS.map((pm) => (
                <div key={pm.id} className="col-sm-6 col-md-4">
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod(pm.id);
                      setPaymentOption(pm.options[0]);
                    }}
                    className={`nc-btn w-100 justify-content-start ${
                      paymentMethod === pm.id ? 'nc-btn-navy' : 'nc-btn-outline'
                    }`}
                  >
                    {pm.label}
                  </button>
                </div>
              ))}
            </div>

            <div className="p-3 rounded bg-light border mb-3">
              <div className="small fw-bold mb-2">{activePayObj.description}</div>
              <select
                className="nc-select form-select-sm"
                value={paymentOption}
                onChange={(e) => setPaymentOption(e.target.value)}
                aria-label="Simulated payment profile"
              >
                {activePayObj.options.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <label className="d-flex align-items-center gap-2 small text-danger">
              <input
                type="checkbox"
                checked={simulateFailure}
                onChange={(e) => setSimulateFailure(e.target.checked)}
              />
              <span>QA Test Mode: Simulate payment failure on next click</span>
            </label>
          </div>
        </div>

        {/* Right Order Total & Step 6 Place Order */}
        <div className="col-lg-4">
          <div className="nc-card p-3 p-md-4 position-sticky" style={{ top: 88 }}>
            <h2 className="h5 fw-bold mb-3 border-bottom pb-2">Checkout Summary</h2>

            <div className="mb-3">
              <label className="small fw-semibold mb-1 d-block">Coupon Code</label>
              <div className="d-flex gap-2">
                <input
                  type="text"
                  className="nc-input py-1 px-2 small text-uppercase"
                  placeholder="Enter code"
                  value={couponCode}
                  onChange={(e) => {
                    const val = e.target.value.toUpperCase();
                    setCouponCode(val);
                    if (!isBuyNow) setAppliedCoupon(val);
                  }}
                />
              </div>
              {pricing.couponError && (
                <div className="text-danger small mt-1">{pricing.couponError}</div>
              )}
            </div>

            <div className="d-flex flex-column gap-2 small mb-3">
              <div className="d-flex justify-content-between">
                <span className="text-secondary">Total MRP</span>
                <span>{formatINR(pricing.totalMrp)}</span>
              </div>
              <div className="d-flex justify-content-between text-success">
                <span>Product Discount</span>
                <span>− {formatINR(pricing.productDiscount)}</span>
              </div>
              <div className="d-flex justify-content-between">
                <span className="text-secondary">Subtotal</span>
                <span>{formatINR(pricing.subtotal)}</span>
              </div>
              {pricing.couponDiscount > 0 && (
                <div className="d-flex justify-content-between text-success">
                  <span>Coupon ({pricing.couponCode})</span>
                  <span>− {formatINR(pricing.couponDiscount)}</span>
                </div>
              )}
              <div className="d-flex justify-content-between">
                <span className="text-secondary">Delivery</span>
                <span>{pricing.deliveryCharge === 0 ? 'FREE' : formatINR(pricing.deliveryCharge)}</span>
              </div>
              <div className="d-flex justify-content-between text-secondary" style={{ fontSize: '12px' }}>
                <span>Included GST (18% est.)</span>
                <span>{formatINR(pricing.includedGst)}</span>
              </div>
            </div>

            <div className="d-flex justify-content-between align-items-center border-top border-bottom py-3 mb-3">
              <span className="fw-bold">Order Total</span>
              <span className="fs-4 fw-bold text-dark">{formatINR(pricing.finalPayable)}</span>
            </div>

            <button
              type="button"
              disabled={isPlacing || !selectedAddress}
              onClick={handlePlaceOrder}
              className="nc-btn nc-btn-amber nc-btn-lg w-100"
            >
              {isPlacing ? 'Processing Simulated Payment...' : `Confirm & Place Order`}
            </button>

            <div className="small text-secondary text-center mt-3 d-flex align-items-center justify-content-center gap-1">
              <ShieldCheck size={14} /> By placing this order you confirm demo terms
            </div>
            <div className="text-center mt-2">
              <Link to="/cart" className="small">
                ← Return to Cart
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
