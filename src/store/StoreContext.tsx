import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type {
  Address, CartLine, ContactMessage, Coupon, NewsletterSignup, Order, OrderStatus,
  Product, Review, ReturnStatus, User,
} from '../lib/types';
import { storage, uid } from '../lib/storage';
import { demoHash } from '../lib/validation';
import { SEED_COUPONS, SEED_PRODUCTS, SEED_REVIEWS } from '../data/catalog';
import { SEED_USERS, buildSeedOrders } from '../data/seed';
import { evaluateCoupon, priceLines, type ShippingMethod } from '../lib/pricing';

const DATA_VERSION = 'v1';

export interface Toast { id: string; message: string; tone: 'success' | 'error' | 'info'; action?: { label: string; to: string }; }

export interface PlaceOrderInput {
  email: string; phone: string; customerName: string;
  address: Order['address'];
  shippingMethod: ShippingMethod;
  paymentMethod: Order['paymentMethod'];
}

export interface AuthResult { ok: boolean; message: string; }

interface StoreValue {
  ready: boolean;
  products: Product[];
  reviews: Review[];
  coupons: Coupon[];
  orders: Order[];
  users: User[];
  currentUser: User | null;
  isAdmin: boolean;

  cart: CartLine[];
  cartCount: number;
  addToCart: (productId: string, size: string, colour: string, quantity?: number) => AuthResult;
  updateLineQuantity: (index: number, quantity: number) => void;
  removeLine: (index: number) => void;
  clearCart: () => void;

  couponCode: string | null;
  couponDiscountFor: (subtotal: number) => number;
  applyCoupon: (code: string, subtotal: number) => AuthResult;
  removeCoupon: () => void;

  wishlist: string[];
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (productId: string) => void;
  moveWishlistToCart: (productId: string) => AuthResult;

  recentlyViewed: string[];
  markViewed: (productId: string) => void;

  login: (email: string, password: string) => AuthResult;
  register: (name: string, email: string, password: string, phone: string, optIn: boolean) => AuthResult;
  logout: () => void;
  updateProfile: (patch: Partial<Pick<User, 'name' | 'phone' | 'marketingOptIn'>>) => void;
  changePassword: (current: string, next: string) => AuthResult;
  requestPasswordReset: (email: string) => { ok: boolean; token?: string; message: string };
  resetPassword: (token: string, next: string) => AuthResult;
  saveAddress: (address: Omit<Address, 'id'> & { id?: string }) => void;
  deleteAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;

  placeOrder: (input: PlaceOrderInput) => Order;
  myOrders: Order[];
  requestCancellation: (orderId: string) => void;
  requestReturn: (orderId: string) => void;

  upsertProduct: (product: Product) => void;
  deleteProduct: (productId: string) => void;
  setStock: (productId: string, size: string, stock: number) => void;
  upsertCoupon: (coupon: Coupon) => void;
  deleteCoupon: (code: string) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus, note?: string) => void;
  setReturnStatus: (orderId: string, status: ReturnStatus) => void;

  newsletter: NewsletterSignup[];
  subscribe: (email: string) => AuthResult;
  messages: ContactMessage[];
  submitContact: (payload: Omit<ContactMessage, 'id' | 'at'>) => void;

  toasts: Toast[];
  toast: (message: string, tone?: Toast['tone'], action?: Toast['action']) => void;
  dismissToast: (id: string) => void;

  resetDemoData: () => void;
}

const StoreContext = createContext<StoreValue | null>(null);

const usePersisted = <T,>(key: string, initial: () => T) => {
  const [value, setValue] = useState<T>(() => storage.get<T>(key, initial()));
  useEffect(() => { storage.set(key, value); }, [key, value]);
  return [value, setValue] as const;
};

export const StoreProvider = ({ children }: { children: ReactNode }) => {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const version = storage.get<string>('version', '');
    if (version !== DATA_VERSION) { storage.clearAll(); storage.set('version', DATA_VERSION); }
    setReady(true);
  }, []);

  const [products, setProducts] = usePersisted<Product[]>('products', () => SEED_PRODUCTS);
  const [reviews, setReviews] = usePersisted<Review[]>('reviews', () => SEED_REVIEWS);
  const [coupons, setCoupons] = usePersisted<Coupon[]>('coupons', () => SEED_COUPONS);
  const [orders, setOrders] = usePersisted<Order[]>('orders', () => buildSeedOrders());
  const [users, setUsers] = usePersisted<User[]>('users', () => SEED_USERS);
  const [sessionId, setSessionId] = usePersisted<string | null>('session', () => null);
  const [cart, setCart] = usePersisted<CartLine[]>('cart', () => []);
  const [couponCode, setCouponCode] = usePersisted<string | null>('coupon', () => null);
  const [wishlist, setWishlist] = usePersisted<string[]>('wishlist', () => []);
  const [recentlyViewed, setRecentlyViewed] = usePersisted<string[]>('recent', () => []);
  const [newsletter, setNewsletter] = usePersisted<NewsletterSignup[]>('newsletter', () => []);
  const [messages, setMessages] = usePersisted<ContactMessage[]>('messages', () => []);
  const [resetTokens, setResetTokens] = usePersisted<Record<string, string>>('reset-tokens', () => ({}));
  const [toasts, setToasts] = useState<Toast[]>([]);

  const currentUser = useMemo(() => users.find((u) => u.id === sessionId) ?? null, [users, sessionId]);
  const isAdmin = currentUser?.role === 'admin';

  const dismissToast = useCallback((id: string) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const toast = useCallback((message: string, tone: Toast['tone'] = 'success', action?: Toast['action']) => {
    const id = uid('t');
    setToasts((t) => [...t.slice(-2), { id, message, tone, action }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);

  /* ----------------------------- cart ----------------------------- */
  const addToCart = useCallback<StoreValue['addToCart']>((productId, size, colour, quantity = 1) => {
    const product = products.find((p) => p.id === productId);
    if (!product || !product.active) return { ok: false, message: 'This piece is no longer available.' };
    if (!size) return { ok: false, message: 'Please select a size first.' };
    if (!colour) return { ok: false, message: 'Please select a colour first.' };
    const available = product.sizes.find((s) => s.size === size)?.stock ?? 0;
    if (available <= 0) return { ok: false, message: `Size ${size} is sold out.` };

    let result: AuthResult = { ok: true, message: `${product.name} added to your bag.` };
    setCart((prev) => {
      const idx = prev.findIndex((l) => l.productId === productId && l.size === size && l.colour === colour);
      const existing = idx >= 0 ? prev[idx].quantity : 0;
      if (existing + quantity > available) {
        result = { ok: false, message: `Only ${available} left in size ${size}.` };
        return prev;
      }
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: existing + quantity };
        return next;
      }
      return [...prev, { productId, size, colour, quantity }];
    });
    return result;
  }, [products, setCart]);

  const updateLineQuantity = useCallback<StoreValue['updateLineQuantity']>((index, quantity) => {
    setCart((prev) => {
      const line = prev[index];
      if (!line) return prev;
      if (quantity <= 0) return prev.filter((_, i) => i !== index);
      const product = products.find((p) => p.id === line.productId);
      const available = product?.sizes.find((s) => s.size === line.size)?.stock ?? 0;
      const capped = Math.min(quantity, available);
      if (capped < quantity) toast(`Only ${available} available in size ${line.size}.`, 'info');
      const next = [...prev];
      next[index] = { ...line, quantity: Math.max(capped, 1) };
      return next;
    });
  }, [products, setCart, toast]);

  const removeLine = useCallback<StoreValue['removeLine']>((index) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  }, [setCart]);

  const clearCart = useCallback(() => { setCart([]); setCouponCode(null); }, [setCart, setCouponCode]);

  const cartCount = useMemo(() => cart.reduce((s, l) => s + l.quantity, 0), [cart]);

  /* ---------------------------- coupons ---------------------------- */
  const couponDiscountFor = useCallback((subtotal: number) => {
    if (!couponCode) return 0;
    const coupon = coupons.find((c) => c.code === couponCode);
    return evaluateCoupon(coupon, subtotal).discount;
  }, [couponCode, coupons]);

  const applyCoupon = useCallback<StoreValue['applyCoupon']>((code, subtotal) => {
    const normalised = code.trim().toUpperCase();
    const coupon = coupons.find((c) => c.code === normalised);
    const result = evaluateCoupon(coupon, subtotal);
    if (result.valid) setCouponCode(normalised);
    return { ok: result.valid, message: result.message };
  }, [coupons, setCouponCode]);

  const removeCoupon = useCallback(() => setCouponCode(null), [setCouponCode]);

  /* ---------------------------- wishlist --------------------------- */
  const isWishlisted = useCallback((productId: string) => wishlist.includes(productId), [wishlist]);

  const toggleWishlist = useCallback<StoreValue['toggleWishlist']>((productId) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      toast(exists ? 'Removed from wishlist.' : 'Saved to your wishlist.', exists ? 'info' : 'success');
      return exists ? prev.filter((id) => id !== productId) : [productId, ...prev];
    });
  }, [setWishlist, toast]);

  const moveWishlistToCart = useCallback<StoreValue['moveWishlistToCart']>((productId) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return { ok: false, message: 'This piece is no longer available.' };
    const size = product.sizes.find((s) => s.stock > 0)?.size;
    if (!size) return { ok: false, message: 'This piece is sold out in every size.' };
    const result = addToCart(productId, size, product.colours[0].name, 1);
    if (result.ok) setWishlist((prev) => prev.filter((id) => id !== productId));
    return result;
  }, [products, addToCart, setWishlist]);

  const markViewed = useCallback<StoreValue['markViewed']>((productId) => {
    setRecentlyViewed((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 8));
  }, [setRecentlyViewed]);

  /* ------------------------------ auth ----------------------------- */
  const login = useCallback<StoreValue['login']>((email, password) => {
    const user = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user || user.passwordHash !== demoHash(password)) {
      return { ok: false, message: 'That email and password combination did not match our records.' };
    }
    setSessionId(user.id);
    return { ok: true, message: `Welcome back, ${user.name.split(' ')[0]}.` };
  }, [users, setSessionId]);

  const register = useCallback<StoreValue['register']>((name, email, password, phone, optIn) => {
    const exists = users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (exists) return { ok: false, message: 'An account already exists with this email.' };
    const user: User = {
      id: uid('u'), name: name.trim(), email: email.trim().toLowerCase(), phone: phone.trim(),
      role: 'customer', passwordHash: demoHash(password), addresses: [], marketingOptIn: optIn,
      createdAt: new Date().toISOString(),
    };
    setUsers((prev) => [...prev, user]);
    setSessionId(user.id);
    if (optIn) setNewsletter((prev) => prev.some((n) => n.email === user.email) ? prev : [...prev, { email: user.email, at: new Date().toISOString() }]);
    return { ok: true, message: `Welcome to ÉLAN STUDIO, ${user.name.split(' ')[0]}.` };
  }, [users, setUsers, setSessionId, setNewsletter]);

  const logout = useCallback(() => { setSessionId(null); toast('You have been signed out.', 'info'); }, [setSessionId, toast]);

  const patchCurrentUser = useCallback((patch: (u: User) => User) => {
    setUsers((prev) => prev.map((u) => (u.id === sessionId ? patch(u) : u)));
  }, [sessionId, setUsers]);

  const updateProfile = useCallback<StoreValue['updateProfile']>((patch) => {
    patchCurrentUser((u) => ({ ...u, ...patch }));
  }, [patchCurrentUser]);

  const changePassword = useCallback<StoreValue['changePassword']>((current, next) => {
    if (!currentUser) return { ok: false, message: 'Please sign in first.' };
    if (currentUser.passwordHash !== demoHash(current)) return { ok: false, message: 'Your current password is incorrect.' };
    patchCurrentUser((u) => ({ ...u, passwordHash: demoHash(next) }));
    return { ok: true, message: 'Password updated.' };
  }, [currentUser, patchCurrentUser]);

  const requestPasswordReset = useCallback<StoreValue['requestPasswordReset']>((email) => {
    const user = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user) return { ok: false, message: 'No account found with that email address.' };
    const token = Math.random().toString(36).slice(2, 10).toUpperCase();
    setResetTokens((prev) => ({ ...prev, [token]: user.id }));
    return { ok: true, token, message: 'Reset link generated.' };
  }, [users, setResetTokens]);

  const resetPassword = useCallback<StoreValue['resetPassword']>((token, next) => {
    const userId = resetTokens[token.trim().toUpperCase()];
    if (!userId) return { ok: false, message: 'That reset code is invalid or has already been used.' };
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, passwordHash: demoHash(next) } : u)));
    setResetTokens((prev) => {
      const copy = { ...prev };
      delete copy[token.trim().toUpperCase()];
      return copy;
    });
    return { ok: true, message: 'Your password has been reset. Please sign in.' };
  }, [resetTokens, setUsers, setResetTokens]);

  const saveAddress = useCallback<StoreValue['saveAddress']>((address) => {
    patchCurrentUser((u) => {
      const id = address.id ?? uid('addr');
      const incoming: Address = { ...address, id };
      const exists = u.addresses.some((a) => a.id === id);
      let list = exists ? u.addresses.map((a) => (a.id === id ? incoming : a)) : [...u.addresses, incoming];
      if (incoming.isDefault || list.length === 1) {
        list = list.map((a) => ({ ...a, isDefault: a.id === id }));
      }
      return { ...u, addresses: list };
    });
  }, [patchCurrentUser]);

  const deleteAddress = useCallback<StoreValue['deleteAddress']>((id) => {
    patchCurrentUser((u) => {
      const list = u.addresses.filter((a) => a.id !== id);
      if (list.length && !list.some((a) => a.isDefault)) list[0] = { ...list[0], isDefault: true };
      return { ...u, addresses: list };
    });
  }, [patchCurrentUser]);

  const setDefaultAddress = useCallback<StoreValue['setDefaultAddress']>((id) => {
    patchCurrentUser((u) => ({ ...u, addresses: u.addresses.map((a) => ({ ...a, isDefault: a.id === id })) }));
  }, [patchCurrentUser]);

  /* ----------------------------- orders ---------------------------- */
  const placeOrder = useCallback<StoreValue['placeOrder']>((input) => {
    const lines = priceLines(cart, products);
    const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
    const discount = couponDiscountFor(subtotal);
    const afterDiscount = Math.max(subtotal - discount, 0);
    const shipping = input.shippingMethod.id === 'standard' && afterDiscount >= 2499 ? 0 : input.shippingMethod.price;
    const now = new Date().toISOString();
    const seq = 26100 + orders.filter((o) => o.id.startsWith('o_live')).length + 1;

    const order: Order = {
      id: uid('o_live'),
      number: `ELN-${seq}`,
      userId: currentUser?.id ?? null,
      email: input.email, phone: input.phone, customerName: input.customerName,
      items: lines.map((l) => ({
        productId: l.product.id, name: l.product.name, slug: l.product.slug, image: l.product.images[0],
        size: l.size, colour: l.colour, quantity: l.quantity, unitPrice: l.product.price,
      })),
      address: input.address,
      shippingMethod: { ...input.shippingMethod, price: shipping },
      paymentMethod: input.paymentMethod,
      paymentStatus: input.paymentMethod === 'cod' ? 'Pending (COD)' : 'Demo Paid',
      subtotal, discount, couponCode: couponCode ?? undefined,
      shipping, tax: 0, total: afterDiscount + shipping,
      status: 'Confirmed', returnStatus: 'None', cancellationRequested: false,
      placedAt: now,
      timeline: [
        { status: 'Pending', at: now, note: 'Order placed' },
        { status: 'Confirmed', at: now, note: input.paymentMethod === 'cod' ? 'Cash on delivery confirmed' : 'Payment confirmed (demo mode)' },
      ],
    };

    setOrders((prev) => [order, ...prev]);
    setProducts((prev) => prev.map((p) => {
      const sold = order.items.filter((i) => i.productId === p.id);
      if (!sold.length) return p;
      return {
        ...p,
        unitsSold: p.unitsSold + sold.reduce((s, i) => s + i.quantity, 0),
        sizes: p.sizes.map((s) => {
          const qty = sold.filter((i) => i.size === s.size).reduce((sum, i) => sum + i.quantity, 0);
          return qty ? { ...s, stock: Math.max(s.stock - qty, 0) } : s;
        }),
      };
    }));
    if (couponCode) setCoupons((prev) => prev.map((c) => (c.code === couponCode ? { ...c, usedCount: c.usedCount + 1 } : c)));
    clearCart();
    return order;
  }, [cart, products, couponDiscountFor, couponCode, currentUser, orders, setOrders, setProducts, setCoupons, clearCart]);

  const myOrders = useMemo(() => {
    if (!currentUser) return [];
    return orders.filter((o) => o.userId === currentUser.id || o.email.toLowerCase() === currentUser.email.toLowerCase());
  }, [orders, currentUser]);

  const requestCancellation = useCallback<StoreValue['requestCancellation']>((orderId) => {
    setOrders((prev) => prev.map((o) => {
      if (o.id !== orderId) return o;
      const cancellable = ['Pending', 'Confirmed', 'Processing'].includes(o.status);
      const now = new Date().toISOString();
      if (cancellable) {
        return {
          ...o, status: 'Cancelled', cancellationRequested: true,
          paymentStatus: o.paymentStatus === 'Demo Paid' ? 'Refund Initiated' : o.paymentStatus,
          timeline: [...o.timeline, { status: 'Cancelled', at: now, note: 'Cancelled at customer request' }],
        };
      }
      return { ...o, cancellationRequested: true, timeline: [...o.timeline, { status: o.status, at: now, note: 'Cancellation requested — pending review' }] };
    }));
    toast('Cancellation request submitted.', 'info');
  }, [setOrders, toast]);

  const requestReturn = useCallback<StoreValue['requestReturn']>((orderId) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId
      ? { ...o, returnStatus: 'Return Requested', timeline: [...o.timeline, { status: 'Return Requested', at: new Date().toISOString(), note: 'Return requested by customer' }] }
      : o)));
    toast('Return request submitted. Our team will respond within 24 hours.', 'info');
  }, [setOrders, toast]);

  /* ------------------------------ admin ---------------------------- */
  const upsertProduct = useCallback<StoreValue['upsertProduct']>((product) => {
    setProducts((prev) => (prev.some((p) => p.id === product.id)
      ? prev.map((p) => (p.id === product.id ? product : p))
      : [product, ...prev]));
  }, [setProducts]);

  const deleteProduct = useCallback<StoreValue['deleteProduct']>((productId) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
  }, [setProducts]);

  const setStock = useCallback<StoreValue['setStock']>((productId, size, stock) => {
    setProducts((prev) => prev.map((p) => (p.id === productId
      ? { ...p, sizes: p.sizes.map((s) => (s.size === size ? { ...s, stock: Math.max(0, stock) } : s)) }
      : p)));
  }, [setProducts]);

  const upsertCoupon = useCallback<StoreValue['upsertCoupon']>((coupon) => {
    setCoupons((prev) => (prev.some((c) => c.code === coupon.code)
      ? prev.map((c) => (c.code === coupon.code ? coupon : c))
      : [coupon, ...prev]));
  }, [setCoupons]);

  const deleteCoupon = useCallback<StoreValue['deleteCoupon']>((code) => {
    setCoupons((prev) => prev.filter((c) => c.code !== code));
  }, [setCoupons]);

  const updateOrderStatus = useCallback<StoreValue['updateOrderStatus']>((orderId, status, note) => {
    setOrders((prev) => prev.map((o) => {
      if (o.id !== orderId) return o;
      const shipped = ['Shipped', 'Out for Delivery', 'Delivered'].includes(status);
      return {
        ...o,
        status,
        paymentStatus: status === 'Cancelled' && o.paymentStatus === 'Demo Paid' ? 'Refund Initiated' : o.paymentStatus,
        trackingId: o.trackingId ?? (shipped ? `BD${Math.floor(Math.random() * 9e9 + 1e9)}` : undefined),
        courier: o.courier ?? (shipped ? 'BlueDart' : undefined),
        timeline: [...o.timeline, { status, at: new Date().toISOString(), note: note ?? 'Updated by store team' }],
      };
    }));
  }, [setOrders]);

  const setReturnStatus = useCallback<StoreValue['setReturnStatus']>((orderId, status) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId
      ? {
        ...o, returnStatus: status,
        paymentStatus: status === 'Refunded' ? 'Refund Initiated' : o.paymentStatus,
        timeline: [...o.timeline, { status, at: new Date().toISOString(), note: 'Updated by store team' }],
      }
      : o)));
  }, [setOrders]);

  /* --------------------------- engagement -------------------------- */
  const subscribe = useCallback<StoreValue['subscribe']>((email) => {
    const clean = email.trim().toLowerCase();
    if (newsletter.some((n) => n.email === clean)) return { ok: false, message: 'You are already on the list.' };
    setNewsletter((prev) => [...prev, { email: clean, at: new Date().toISOString() }]);
    return { ok: true, message: 'Welcome to the list — your 15% code is STUDIO15.' };
  }, [newsletter, setNewsletter]);

  const submitContact = useCallback<StoreValue['submitContact']>((payload) => {
    setMessages((prev) => [{ ...payload, id: uid('msg'), at: new Date().toISOString() }, ...prev]);
  }, [setMessages]);

  const resetDemoData = useCallback(() => {
    storage.clearAll();
    storage.set('version', DATA_VERSION);
    setProducts(SEED_PRODUCTS); setReviews(SEED_REVIEWS); setCoupons(SEED_COUPONS);
    setOrders(buildSeedOrders()); setUsers(SEED_USERS); setSessionId(null);
    setCart([]); setWishlist([]); setRecentlyViewed([]); setCouponCode(null);
    setNewsletter([]); setMessages([]); setResetTokens({});
    toast('Demo data restored to its original state.', 'success');
  }, [setProducts, setReviews, setCoupons, setOrders, setUsers, setSessionId, setCart, setWishlist, setRecentlyViewed, setCouponCode, setNewsletter, setMessages, setResetTokens, toast]);

  const value: StoreValue = {
    ready, products, reviews, coupons, orders, users, currentUser, isAdmin,
    cart, cartCount, addToCart, updateLineQuantity, removeLine, clearCart,
    couponCode, couponDiscountFor, applyCoupon, removeCoupon,
    wishlist, isWishlisted, toggleWishlist, moveWishlistToCart,
    recentlyViewed, markViewed,
    login, register, logout, updateProfile, changePassword, requestPasswordReset, resetPassword,
    saveAddress, deleteAddress, setDefaultAddress,
    placeOrder, myOrders, requestCancellation, requestReturn,
    upsertProduct, deleteProduct, setStock, upsertCoupon, deleteCoupon, updateOrderStatus, setReturnStatus,
    newsletter, subscribe, messages, submitContact,
    toasts, toast, dismissToast,
    resetDemoData,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useStore = (): StoreValue => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
};
