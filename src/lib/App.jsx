import { useEffect, useMemo, useState } from 'react';
import { supabase } from './lib/supabase';

const T = {
  ar: {
    brand: 'سوقي',
    notifications: 'الإشعارات',
    search: 'ابحث عن أي شيء',
    all: 'الكل',
    fashion: 'أزياء',
    electronics: 'إلكترونيات',
    home: 'المنزل',
    dealTitle: 'عروض اليوم الحصرية',
    dealTimer: 'ينتهي خلال 04:18:52',
    sar: 'ر.س',
    addToCart: 'أضف للسلة',
    filters: 'الفلاتر',
    maxPrice: 'أقصى سعر',
    minRating: 'أقل تقييم',
    homeTab: 'الرئيسية',
    ordersTab: 'طلباتي',
    accountTab: 'الحساب',
    cart: 'السلة',
    checkout: 'إتمام الدفع',
    paymentMethod: 'وسيلة الدفع (إلكتروني فقط)',
    card: 'بطاقة مدى / ائتمان',
    tabby: 'تابي (4 دفعات)',
    tamara: 'تمارا (قسّمها على 3)',
    total: 'الإجمالي',
    loginTitle: 'تسجيل الدخول / إنشاء حساب',
    email: 'البريد الإلكتروني',
    password: 'كلمة المرور',
    signIn: 'دخول',
    signUp: 'تسجيل جديد',
    signOut: 'خروج',
    lang: 'English',
    trackTitle: 'حالة الطلب وتتبع الشحنة',
    noOrders: 'لا توجد طلبات بعد.',
    requestReturn: 'طلب استرجاع',
    emptyProducts: 'لا توجد منتجات مطابقة للفلترة الحالية.',
    needAuth: 'سجّل الدخول أولاً لإتمام الدفع أو عرض الطلبات.',
  },
  en: {
    brand: 'Souqi',
    notifications: 'Notifications',
    search: 'Search anything',
    all: 'All',
    fashion: 'Fashion',
    electronics: 'Electronics',
    home: 'Home',
    dealTitle: 'Daily Flash Deal',
    dealTimer: 'Ends in 04:18:52',
    sar: 'SAR',
    addToCart: 'Add to Cart',
    filters: 'Filters',
    maxPrice: 'Max Price',
    minRating: 'Min Rating',
    homeTab: 'Home',
    ordersTab: 'Orders',
    accountTab: 'Account',
    cart: 'Cart',
    checkout: 'Pay Now',
    paymentMethod: 'Payment Method (Online Only)',
    card: 'Card (Mada / Visa / Mastercard)',
    tabby: 'Tabby (4 installments)',
    tamara: 'Tamara (Split in 3)',
    total: 'Total',
    loginTitle: 'Sign In / Sign Up',
    email: 'Email',
    password: 'Password',
    signIn: 'Sign In',
    signUp: 'Create Account',
    signOut: 'Sign Out',
    lang: 'العربية',
    trackTitle: 'Order Status & Tracking',
    noOrders: 'No orders yet.',
    requestReturn: 'Request Return',
    emptyProducts: 'No products match the selected filters.',
    needAuth: 'Please sign in first to pay or view orders.',
  },
};

const PASTEL = ['#fde8ef', '#e5e9fc', '#fbf2cf', '#dff7ea'];

const DEMO_PRODUCTS = [
  { id: 'demo-1', title: 'سماعة لاسلكية برو', titleEn: 'Wireless Headset Pro', price: 249, rating: 4.8, category: 'electronics', store: 'متجر التقنية', active: true },
  { id: 'demo-2', title: 'عباية عملية فاخرة', titleEn: 'Classic Abaya', price: 320, rating: 4.6, category: 'fashion', store: 'دار الأناقة', active: true },
  { id: 'demo-3', title: 'غلاية ذكية للبيت', titleEn: 'Smart Kettle', price: 145, rating: 4.5, category: 'home', store: 'ركن المنزل', active: true },
  { id: 'demo-4', title: 'ساعة رياضية AMOLED', titleEn: 'AMOLED Sport Watch', price: 390, rating: 4.9, category: 'electronics', store: 'متجر التقنية', active: true },
];

export default function App() {
  const [lang, setLang] = useState('ar');
  const t = T[lang];
  const isRTL = lang === 'ar';

  const [tab, setTab] = useState('home');
  const [products, setProducts] = useState(DEMO_PRODUCTS);
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [maxPrice, setMaxPrice] = useState(1000);
  const [minRating, setMinRating] = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  const [cart, setCart] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('card'); // card | tabby | tamara (no COD)
  const [orders, setOrders] = useState([]);
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
  }, [lang, isRTL]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (data.session?.user) loadOrders(data.session.user.id);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
      if (s?.user) loadOrders(s.user.id);
      else setOrders([]);
    });
    loadProducts();
    return () => sub.subscription.unsubscribe();
  }, []);

  async function loadProducts() {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('active', true);
    if (!error && data && data.length > 0) {
      setProducts(
        data.map((p, idx) => ({
          id: p.id,
          title: p.title || p.name || 'منتج',
          titleEn: p.title_en || p.title || 'Product',
          price: Number(p.price ?? 0),
          rating: Number(p.rating ?? 4.7),
          category: p.category || 'all',
          store: p.store_name || 'سوقي',
          active: p.active,
        }))
      );
    }
  }

  async function loadOrders(userId) {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('buyer_id', userId)
      .order('created_at', { ascending: false });
    if (!error && data) setOrders(data);
  }

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const name = (isRTL ? p.title : p.titleEn).toLowerCase();
      const matchQ = !query.trim() || name.includes(query.trim().toLowerCase());
      const matchCat = category === 'all' || p.category === category;
      const matchPrice = Number(p.price) <= Number(maxPrice);
      const matchRating = Number(p.rating) >= Number(minRating);
      return matchQ && matchCat && matchPrice && matchRating;
    });
  }, [products, query, category, maxPrice, minRating, isRTL]);

  const total = useMemo(
    () => cart.reduce((s, item) => s + item.price * item.qty, 0),
    [cart]
  );

  function addToCart(product) {
    setCart((prev) => {
      const found = prev.find((i) => i.id === product.id);
      if (found) return prev.map((i) => (i.id === product.id ? { ...i, qty: i.qty + 1 } : i));
      return [...prev, { ...product, qty: 1 }];
    });
  }

  async function handleAuth(mode) {
    setMsg('');
    const res =
      mode === 'in'
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password });
    if (res.error) setMsg(res.error.message);
    else setMsg(mode === 'in' ? 'تم تسجيل الدخول.' : 'تم إنشاء الحساب، تحقق من بريدك إذا لزم.');
  }

  async function handleCheckout() {
    if (!session?.user) {
      setTab('account');
      setMsg(t.needAuth);
      return;
    }
    if (!cart.length) return;

    // ملاحظة إنتاجية: التحقق النهائي للدفع عبر تابي/تمارا/البطاقة يتم عبر Webhook/Edge Function
    const { data: order, error } = await supabase
      .from('orders')
      .insert({
        buyer_id: session.user.id,
        total_amount: total,
        status: 'paid_pending_shipping',
        payment_method: paymentMethod,
      })
      .select('*')
      .single();

    if (error) {
      setMsg(error.message);
      return;
    }

    const itemsPayload = cart
      .filter((i) => !String(i.id).startsWith('demo-'))
      .map((i) => ({
        order_id: order.id,
        product_id: i.id,
        quantity: i.qty,
        unit_price: i.price,
      }));

    if (itemsPayload.length > 0) {
      await supabase.from('order_items').insert(itemsPayload);
    }

    setCart([]);
    setTab('orders');
    await loadOrders(session.user.id);
    setMsg(`تم تأكيد الطلب #${order.id} عبر (${paymentMethod}).`);
  }

  async function requestReturn(orderId) {
    if (!session?.user) return;
    const { error } = await supabase.from('returns').insert({
      order_id: orderId,
      status: 'requested',
      reason: 'طلب استرجاع من التطبيق',
    });
    setMsg(error ? error.message : `تم رفع طلب الاسترجاع للطلب #${orderId}.`);
  }

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} style={{ minHeight: '100vh', background: '#f7f7fb', color: '#17153b', fontFamily: 'system-ui, sans-serif', paddingBottom: 84 }}>
      <div style={{ maxWidth: 520, margin: '0 auto', padding: 16 }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 32, fontWeight: 800, color: '#2b1f78' }}>{t.brand}</h1>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={() => setLang(isRTL ? 'en' : 'ar')} style={pillBtn(false)}>{t.lang}</button>
            <button onClick={() => setMsg('لا توجد إشعارات جديدة.')} style={pillBtn(false)}>{t.notifications}</button>
          </div>
        </header>

        {msg && <div style={{ background: '#ede9fe', color: '#2b1f78', padding: 10, borderRadius: 12, marginBottom: 12, fontSize: 13 }}>{msg}</div>}

        {tab === 'home' && (
          <>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.search}
                style={{ flex: 1, padding: '12px 14px', borderRadius: 14, border: '1px solid #e2e2ee', background: '#fff' }}
              />
              <button onClick={() => setShowFilters((v) => !v)} style={pillBtn(showFilters)}>{t.filters}</button>
            </div>

            {showFilters && (
              <div style={{ background: '#fff', padding: 12, borderRadius: 14, marginBottom: 12, border: '1px solid #ececf6', display: 'grid', gap: 10 }}>
                <label style={{ fontSize: 13 }}>
                  {t.maxPrice}: <strong>{maxPrice} {t.sar}</strong>
                  <input type="range" min="50" max="2000" step="25" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} style={{ width: '100%' }} />
                </label>
                <label style={{ fontSize: 13 }}>
                  {t.minRating}: <strong>{minRating}★</strong>
                  <select value={minRating} onChange={(e) => setMinRating(Number(e.target.value))} style={{ width: '100%', padding: 8, borderRadius: 10, marginTop: 4 }}>
                    <option value={0}>0+</option>
                    <option value={4}>4.0+</option>
                    <option value={4.5}>4.5+</option>
                    <option value={4.8}>4.8+</option>
                  </select>
                </label>
              </div>
            )}

            <div style={{ display: 'flex', gap: 8, overflowX: 'auto', marginBottom: 14 }}>
              {[
                ['all', t.all],
                ['fashion', t.fashion],
                ['electronics', t.electronics],
                ['home', t.home],
              ].map(([key, label]) => (
                <button key={key} onClick={() => setCategory(key)} style={pillBtn(category === key)}>{label}</button>
              ))}
            </div>

            <div style={{ background: '#1e1646', color: '#fff', borderRadius: 20, padding: '18px 20px', marginBottom: 16 }}>
              <div style={{ fontSize: 20, fontWeight: 700 }}>{t.dealTitle}</div>
              <div style={{ fontSize: 13, opacity: 0.85, marginTop: 4 }}>{t.dealTimer}</div>
            </div>

            {filtered.length === 0 ? (
              <div style={{ background: '#fff', padding: 20, borderRadius: 16, textAlign: 'center' }}>{t.emptyProducts}</div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {filtered.map((p, idx) => (
                  <div key={p.id} style={{ background: '#fff', borderRadius: 18, padding: 10, border: '1px solid #efeff7' }}>
                    <div style={{ height: 112, borderRadius: 14, background: PASTEL[idx % PASTEL.length], display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, marginBottom: 10 }}>
                      {isRTL ? p.title : p.titleEn}
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{isRTL ? p.title : p.titleEn}</div>
                    <div style={{ fontWeight: 800, fontSize: 16, margin: '4px 0' }}>{p.price} {t.sar}</div>
                    <div style={{ fontSize: 12, color: '#64627a', marginBottom: 8 }}>★ {p.rating} · {p.store}</div>
                    <button onClick={() => addToCart(p)} style={{ width: '100%', padding: 9, borderRadius: 12, border: 0, background: '#3825a8', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>
                      {t.addToCart}
                    </button>
                  </div>
                ))}
              </div>
            )}

            {cart.length > 0 && (
              <section style={{ marginTop: 18, background: '#fff', borderRadius: 18, padding: 14, border: '1px solid #e5e5f2' }}>
                <h3 style={{ marginTop: 0 }}>{t.cart} ({cart.reduce((s, i) => s + i.qty, 0)})</h3>
                {cart.map((i) => (
                  <div key={i.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, marginBottom: 6 }}>
                    <span>{isRTL ? i.title : i.titleEn} × {i.qty}</span>
                    <strong>{i.price * i.qty} {t.sar}</strong>
                  </div>
                ))}
                <div style={{ marginTop: 10, fontSize: 13, fontWeight: 700 }}>{t.paymentMethod}</div>
                <div style={{ display: 'grid', gap: 6, margin: '8px 0 12px' }}>
                  {[
                    ['card', t.card],
                    ['tabby', t.tabby],
                    ['tamara', t.tamara],
                  ].map(([val, lbl]) => (
                    <label key={val} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                      <input type="radio" name="pay" checked={paymentMethod === val} onChange={() => setPaymentMethod(val)} />
                      {lbl}
                    </label>
                  ))}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>{t.total}: {total} {t.sar}</strong>
                  <button onClick={handleCheckout} style={{ padding: '10px 16px', borderRadius: 12, border: 0, background: '#1e1646', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>
                    {t.checkout}
                  </button>
                </div>
              </section>
            )}
          </>
        )}

        {tab === 'orders' && (
          <section style={{ display: 'grid', gap: 10 }}>
            <h2 style={{ margin: '0 0 6px' }}>{t.trackTitle}</h2>
            {!session?.user ? (
              <div style={{ background: '#fff', padding: 16, borderRadius: 16 }}>{t.needAuth}</div>
            ) : orders.length === 0 ? (
              <div style={{ background: '#fff', padding: 16, borderRadius: 16 }}>{t.noOrders}</div>
            ) : (
              orders.map((o) => (
                <div key={o.id} style={{ background: '#fff', padding: 14, borderRadius: 16, border: '1px solid #ececf6' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                    <span>#{o.id}</span>
                    <span>{o.status || 'processing'}</span>
                  </div>
                  <div style={{ fontSize: 13, color: '#555', marginTop: 6 }}>
                    {o.total_amount} {t.sar} · {o.payment_method || paymentMethod}
                  </div>
                  <button onClick={() => requestReturn(o.id)} style={{ ...pillBtn(false), marginTop: 10 }}>
                    {t.requestReturn}
                  </button>
                </div>
              ))
            )}
          </section>
        )}

        {tab === 'account' && (
          <section style={{ background: '#fff', padding: 16, borderRadius: 18, border: '1px solid #ececf6' }}>
            <h2 style={{ marginTop: 0 }}>{t.accountTab}</h2>
            {session?.user ? (
              <>
                <p style={{ fontSize: 14 }}>{session.user.email}</p>
                <button onClick={() => supabase.auth.signOut()} style={pillBtn(true)}>{t.signOut}</button>
              </>
            ) : (
              <div style={{ display: 'grid', gap: 10 }}>
                <div style={{ fontWeight: 700 }}>{t.loginTitle}</div>
                <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t.email} style={{ padding: 10, borderRadius: 10, border: '1px solid #ddd' }} />
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t.password} style={{ padding: 10, borderRadius: 10, border: '1px solid #ddd' }} />
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => handleAuth('in')} style={pillBtn(true)}>{t.signIn}</button>
                  <button onClick={() => handleAuth('up')} style={pillBtn(false)}>{t.signUp}</button>
                </div>
              </div>
            )}
          </section>
        )}
      </div>

      <nav style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: '#fff', borderTop: '1px solid #e6e6f0', display: 'flex', justifyContent: 'space-around', padding: '10px 8px' }}>
        <button onClick={() => setTab('home')} style={navBtn(tab === 'home')}>{t.homeTab}</button>
        <button onClick={() => setTab('orders')} style={navBtn(tab === 'orders')}>{t.ordersTab}</button>
        <button onClick={() => setTab('account')} style={navBtn(tab === 'account')}>{t.accountTab}</button>
      </nav>
    </div>
  );
}

function pillBtn(active) {
  return {
    padding: '8px 14px',
    borderRadius: 999,
    border: active ? 0 : '1px solid #e2e2ee',
    background: active ? '#3825a8' : '#efeef8',
    color: active ? '#fff' : '#2b1f78',
    fontWeight: 700,
    fontSize: 13,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  };
}

function navBtn(active) {
  return {
    background: 'transparent',
    border: 0,
    color: active ? '#3825a8' : '#6f6d85',
    fontWeight: active ? 800 : 600,
    fontSize: 14,
    cursor: 'pointer',
  };
}
