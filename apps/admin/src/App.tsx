import { useEffect, useState } from 'react';
import { Logo } from './components/Logo';
import { data } from './data';
import type {
  AuditEntry, Customer, Order, Overview, Payment, Permission, Pkg, Role, Session, StaffMember, TemplateGroup,
} from './data/types';

type Screen = 'home' | 'orders' | 'payments' | 'customers' | 'templates' | 'staff' | 'audit';
type Load<T> = { state: 'loading' } | { state: 'error'; message: string } | { state: 'ready'; value: T };

function useLoad<T>(fn: () => Promise<T>, deps: unknown[] = []): [Load<T>, () => void] {
  const [load, setLoad] = useState<Load<T>>({ state: 'loading' });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let live = true;
    setLoad({ state: 'loading' });
    fn().then(
      (value) => live && setLoad({ state: 'ready', value }),
      (e: unknown) => live && setLoad({ state: 'error', message: e instanceof Error ? e.message : 'حدث خطأ' }),
    );
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);
  return [load, () => setTick((t) => t + 1)];
}

function StateView<T>({ load, empty, children }: { load: Load<T>; empty?: (v: T) => boolean; children: (v: T) => React.ReactNode }) {
  if (load.state === 'loading') return <div className="state">جارٍ التحميل…</div>;
  if (load.state === 'error') return <div className="state error">تعذّر التحميل: {load.message}</div>;
  if (empty?.(load.value)) return <div className="state">لا توجد بيانات بعد.</div>;
  return <>{children(load.value)}</>;
}

const money = (n: number) => n.toLocaleString('en-US');

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [role, setRole] = useState<Role>('owner');
  const [screen, setScreen] = useState<Screen>('home');
  const [toast, setToast] = useState('');

  const showToast = (m: string) => { setToast(m); setTimeout(() => setToast(''), 3400); };

  if (!session) return <Login onDone={(s) => { setSession(s); setRole(s.role); }} />;

  // Demo role switcher: shows how the UI changes for an admin without owner permissions.
  const effective: Session = role === 'owner' ? session : {
    name: 'أدمن تجريبي', role: 'admin',
    permissions: ['orders.review', 'customers.view', 'templates.manage'],
  };
  const can = (p: Permission) => effective.permissions.includes(p);

  const nav: { id: Screen; label: string; perm?: Permission }[] = [
    { id: 'home', label: 'نظرة عامة' },
    { id: 'orders', label: 'الطلبات', perm: 'orders.review' },
    { id: 'payments', label: 'الدفع والوصولات', perm: 'payments.confirm' },
    { id: 'customers', label: 'الزبائن', perm: 'customers.view' },
    { id: 'templates', label: 'القوالب والباقات', perm: 'templates.manage' },
    { id: 'staff', label: 'الأدمن والصلاحيات', perm: 'staff.manage' },
    { id: 'audit', label: 'سجل التدقيق', perm: 'audit.view' },
  ];

  return (
    <div className="app">
      <aside>
        <Logo light />
        <div className="role">
          <b>{effective.name}</b>
          <br />
          {effective.role === 'owner' ? 'صلاحية كاملة · تحقق بخطوتين مفعّل' : 'صلاحيات محدودة من المالك'}
        </div>
        <nav>
          {nav.filter((n) => !n.perm || can(n.perm)).map((n) => (
            <button key={n.id} className={screen === n.id ? 'on' : ''} onClick={() => setScreen(n.id)}>{n.label}</button>
          ))}
        </nav>
        <div className="switcher">
          <span>عرض تجريبي كـ:</span>
          <button className={role === 'owner' ? 'on' : ''} onClick={() => { setRole('owner'); setScreen('home'); }}>مالك</button>
          <button className={role === 'admin' ? 'on' : ''} onClick={() => { setRole('admin'); setScreen('home'); }}>أدمن</button>
        </div>
        <button className="logout" onClick={() => setSession(null)}>تسجيل الخروج</button>
      </aside>
      <main>
        <div className="demo">بيانات تجريبية للتصميم فقط — اللوحة غير مربوطة بالباك إند، والدخول تجريبي وليس مصادقة حقيقية.</div>
        {screen === 'home' && <Home go={setScreen} can={can} />}
        {screen === 'orders' && can('orders.review') && <Orders />}
        {screen === 'payments' && can('payments.confirm') && <Payments toast={showToast} />}
        {screen === 'customers' && can('customers.view') && <Customers />}
        {screen === 'templates' && can('templates.manage') && <Templates owner={effective.role === 'owner'} />}
        {screen === 'staff' && can('staff.manage') && <Staff toast={showToast} />}
        {screen === 'audit' && can('audit.view') && <Audit />}
      </main>
      {toast && <div className="toast show">{toast}</div>}
    </div>
  );
}

function Login({ onDone }: { onDone: (s: Session) => void }) {
  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [totp, setTotp] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setError(''); setBusy(true);
    try {
      const s = await data.demoLogin(email, password, totp);
      onDone(s);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'فشل الدخول التجريبي');
    } finally { setBusy(false); }
  };

  return (
    <div className="loginWrap">
      <div className="loginCard">
        <Logo />
        <h1>لوحة المالك والأدمن</h1>
        <p className="sub">دخول منفصل عن موقع الزبائن، على سب دومين خاص.</p>
        <div className="demo">دخول تجريبي للتصميم فقط — ليست مصادقة حقيقية، ولا تُدخل كلمة سرك الحقيقية.</div>
        {step === 1 ? (
          <>
            <label>البريد الإلكتروني<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="owner@example.com" /></label>
            <label>كلمة السر<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
            <button className="btn wide" disabled={!email || !password} onClick={() => setStep(2)}>متابعة</button>
          </>
        ) : (
          <>
            <label>رمز التحقق بخطوتين (6 أرقام)<input inputMode="numeric" maxLength={6} value={totp} onChange={(e) => setTotp(e.target.value.replace(/\D/g, ''))} placeholder="123456" /></label>
            <button className="btn wide" disabled={busy || totp.length !== 6} onClick={submit}>{busy ? 'جارٍ التحقق…' : 'دخول اللوحة'}</button>
            <button className="btn ghost wide" onClick={() => setStep(1)}>رجوع</button>
          </>
        )}
        {error && <div className="state error">{error}</div>}
      </div>
    </div>
  );
}

function Home({ go, can }: { go: (s: Screen) => void; can: (p: Permission) => boolean }) {
  const [ov] = useLoad<Overview>(() => data.overview());
  const [orders] = useLoad<Order[]>(() => data.orders());
  return (
    <>
      <h1>مساء الخير</h1>
      <p className="sub">هذا ما ينتظرك اليوم في قِرى.</p>
      <StateView load={ov}>
        {(o) => (
          <div className="grid">
            <div className="card"><div className="n">{o.pendingOrders}</div><div className="l">طلبات بانتظار الاعتماد</div></div>
            <div className="card"><div className="n">{o.pendingPayments}</div><div className="l">وصولات دفع للمراجعة</div></div>
            <div className="card"><div className="n">{o.activeInvitations}</div><div className="l">دعوة نشطة الآن</div></div>
            <div className="card"><div className="n">{money(o.monthRevenue)}</div><div className="l">دينار إيراد هذا الشهر</div></div>
          </div>
        )}
      </StateView>
      <div className="panel">
        <h2>يحتاج قرارك</h2>
        <StateView load={orders} empty={(v) => v.filter((x) => x.status === 'awaiting_approval').length === 0}>
          {(list) => (
            <table>
              <thead><tr><th>الطلب</th><th>الباقة</th><th>المبلغ</th><th>الحالة</th><th /></tr></thead>
              <tbody>
                {list.filter((x) => x.status === 'awaiting_approval').map((x) => (
                  <tr key={x.id}>
                    <td>{x.couple} — {x.city}</td><td>{x.pkg}</td><td>{money(x.amount)}</td>
                    <td><span className="pill wait">وصل بانتظار الاعتماد</span></td>
                    <td>{can('payments.confirm') && <button className="btn" onClick={() => go('payments')}>راجع الوصل</button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </StateView>
      </div>
    </>
  );
}

const orderStatus: Record<Order['status'], [string, string]> = {
  awaiting_payment: ['بانتظار الدفع', 'grey'],
  awaiting_approval: ['بانتظار اعتماد الدفع', 'wait'],
  active: ['مفعّلة', 'ok'],
};

function Orders() {
  const [orders] = useLoad<Order[]>(() => data.orders());
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<'all' | Order['status']>('all');
  return (
    <>
      <h1>الطلبات</h1>
      <p className="sub">كل طلب بباقته وحالته وموعد مناسبته.</p>
      <input className="search" placeholder="ابحث باسم العروسين أو المدينة…" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="chips">
        {([['all', 'الكل'], ['awaiting_approval', 'بانتظار الاعتماد'], ['active', 'مفعّلة'], ['awaiting_payment', 'بانتظار الدفع']] as const).map(([v, l]) => (
          <button key={v} className={filter === v ? 'on' : ''} onClick={() => setFilter(v)}>{l}</button>
        ))}
      </div>
      <div className="panel">
        <StateView load={orders} empty={(v) => v.filter((x) => (filter === 'all' || x.status === filter) && (x.couple + x.city).includes(q)).length === 0}>
          {(list) => (
            <table>
              <thead><tr><th>العروسان</th><th>المدينة</th><th>الباقة</th><th>المناسبة</th><th>الحالة</th></tr></thead>
              <tbody>
                {list.filter((x) => (filter === 'all' || x.status === filter) && (x.couple + x.city).includes(q)).map((x) => (
                  <tr key={x.id}><td>{x.couple}</td><td>{x.city}</td><td>{x.pkg}</td><td>{x.date}</td>
                    <td><span className={`pill ${orderStatus[x.status][1]}`}>{orderStatus[x.status][0]}</span></td></tr>
                ))}
              </tbody>
            </table>
          )}
        </StateView>
      </div>
    </>
  );
}

function Payments({ toast }: { toast: (m: string) => void }) {
  const [payments, reload] = useLoad<Payment[]>(() => data.payments());
  const [confirm, setConfirm] = useState<{ p: Payment; decision: 'approved' | 'rejected' } | null>(null);
  const [busy, setBusy] = useState(false);

  const decide = async () => {
    if (!confirm) return;
    setBusy(true);
    await data.decidePayment(confirm.p.id, confirm.decision);
    setBusy(false);
    toast(confirm.decision === 'approved'
      ? `اعتمدت الدفع وفعّلت دعوة ${confirm.p.couple} — سُجل القرار`
      : `رفضت وصل ${confirm.p.couple} — سُجل القرار`);
    setConfirm(null);
    reload();
  };

  return (
    <>
      <h1>الدفع والوصولات</h1>
      <p className="sub">الوصولات خاصة، لا يراها إلا من عنده صلاحية تأكيد الدفع، وبعد تحقق بخطوتين حديث.</p>
      <div className="panel">
        <StateView load={payments} empty={(v) => v.length === 0}>
          {(list) => (
            <table>
              <thead><tr><th>الطلب</th><th>طريقة الدفع</th><th>المبلغ</th><th>الوصل</th><th>القرار</th></tr></thead>
              <tbody>
                {list.map((p) => (
                  <tr key={p.id}>
                    <td>{p.couple}</td><td>{p.method === 'SuperQi' ? 'سوبر كي' : 'زين كاش'}</td><td>{money(p.amount)}</td>
                    <td><button className="btn ghost" onClick={() => toast('هنا يفتح الوصل الخاص داخل اللوحة')}>عرض الوصل</button></td>
                    <td>
                      {p.status === 'pending' ? (
                        <>
                          <button className="btn" onClick={() => setConfirm({ p, decision: 'approved' })}>اعتماد وتفعيل</button>{' '}
                          <button className="btn ghost" onClick={() => setConfirm({ p, decision: 'rejected' })}>رفض</button>
                        </>
                      ) : (
                        <span className={`pill ${p.status === 'approved' ? 'ok' : 'grey'}`}>
                          {p.status === 'approved' ? 'اعتُمد وفُعّلت الدعوة' : 'رُفض الوصل'} — مسجل بالتدقيق
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </StateView>
      </div>
      {confirm && (
        <div className="overlay" role="dialog" aria-modal="true">
          <div className="dialog">
            <h2>{confirm.decision === 'approved' ? 'اعتماد الدفع وتفعيل الدعوة؟' : 'رفض الوصل؟'}</h2>
            <p>{confirm.p.couple} — {money(confirm.p.amount)} دينار عبر {confirm.p.method === 'SuperQi' ? 'سوبر كي' : 'زين كاش'}. هذا القرار يُسجل في سجل التدقيق.</p>
            <div className="row">
              <button className="btn" disabled={busy} onClick={decide}>{busy ? 'جارٍ التنفيذ…' : 'نعم، تأكيد'}</button>
              <button className="btn ghost" disabled={busy} onClick={() => setConfirm(null)}>إلغاء</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function Customers() {
  const [customers] = useLoad<Customer[]>(() => data.customers());
  const [q, setQ] = useState('');
  return (
    <>
      <h1>الزبائن</h1>
      <p className="sub">حسابات الزبائن ودعواتهم وحالة كل دعوة.</p>
      <input className="search" placeholder="ابحث عن زبون…" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="panel">
        <StateView load={customers} empty={(v) => v.filter((c) => c.name.includes(q)).length === 0}>
          {(list) => (
            <table>
              <thead><tr><th>الزبون</th><th>الباقة</th><th>الضيوف المؤكدون</th><th>الحالة</th></tr></thead>
              <tbody>
                {list.filter((c) => c.name.includes(q)).map((c) => (
                  <tr key={c.id}><td>{c.name}</td><td>{c.plan}</td><td>{c.guests}</td>
                    <td><span className={`pill ${c.status === 'active' ? 'ok' : 'wait'}`}>{c.status === 'active' ? 'نشطة' : 'بانتظار التفعيل'}</span></td></tr>
                ))}
              </tbody>
            </table>
          )}
        </StateView>
      </div>
    </>
  );
}

function Templates({ owner }: { owner: boolean }) {
  const [pkgs] = useLoad<Pkg[]>(() => data.packages());
  const [groups] = useLoad<TemplateGroup[]>(() => data.templateGroups());
  return (
    <>
      <h1>القوالب والباقات</h1>
      <p className="sub">الأسعار والحدود من هنا{owner ? '، وتغييرها صلاحيتك كمالك.' : ' — تغيير الأسعار صلاحية مالك فقط.'}</p>
      <StateView load={pkgs}>
        {(list) => (
          <div className="grid three">
            {list.map((p) => (
              <div className="card" key={p.id}>
                <div className="n">{money(p.price)}</div>
                <div className="l">{p.name} — دينار</div>
                <div className="d">{p.detail}</div>
                {owner && <button className="btn ghost small">تعديل السعر</button>}
              </div>
            ))}
          </div>
        )}
      </StateView>
      <div className="panel">
        <h2>المجموعات العراقية</h2>
        <StateView load={groups} empty={(v) => v.length === 0}>
          {(list) => (
            <table>
              <thead><tr><th>المجموعة</th><th>القوالب</th><th>الحالة</th></tr></thead>
              <tbody>
                {list.map((g) => (
                  <tr key={g.id}><td>{g.name}</td><td>{g.templates}</td>
                    <td><span className={`pill ${g.status === 'published' ? 'ok' : 'rose'}`}>{g.status === 'published' ? 'منشورة' : 'قيد المراجعة'}</span></td></tr>
                ))}
              </tbody>
            </table>
          )}
        </StateView>
      </div>
    </>
  );
}

const PERMS: { id: Permission; label: string; ownerOnly?: boolean }[] = [
  { id: 'orders.review', label: 'مراجعة الطلبات' },
  { id: 'payments.confirm', label: 'تأكيد الدفع واعتماد الوصولات' },
  { id: 'customers.view', label: 'عرض الزبائن' },
  { id: 'templates.manage', label: 'إدارة القوالب' },
  { id: 'packages.prices', label: 'تغيير الأسعار والباقات', ownerOnly: true },
  { id: 'staff.manage', label: 'إدارة الأدمن', ownerOnly: true },
];

function Staff({ toast }: { toast: (m: string) => void }) {
  const [staff, reload] = useLoad<StaffMember[]>(() => data.staff());
  const toggle = async (member: StaffMember, perm: Permission, granted: boolean) => {
    await data.setPermission(member.id, perm, granted);
    toast(granted ? 'مُنحت الصلاحية وسُجلت' : 'سُحبت الصلاحية وسُجلت');
    reload();
  };
  return (
    <>
      <h1>الأدمن والصلاحيات</h1>
      <p className="sub">أنت المالك الوحيد. الأدمن يشتغل بصلاحيات تنطيها وتسحبها أنت، وكل عملية حساسة تحتاج تحققًا بخطوتين حديثًا.</p>
      <StateView load={staff} empty={(v) => v.length === 0}>
        {(list) => list.map((member) => (
          <div className="panel" key={member.id}>
            <h2>{member.name}</h2>
            {PERMS.map((perm) => {
              const on = member.permissions.includes(perm.id);
              return (
                <div className="perm" key={perm.id}>
                  <span>{perm.label}{perm.ownerOnly && <span className="pill rose">مالك فقط</span>}</span>
                  <button
                    aria-label={perm.label}
                    className={`tgl ${on ? 'on' : ''} ${perm.ownerOnly ? 'locked' : ''}`}
                    onClick={() => (perm.ownerOnly ? toast('هذه صلاحية مالك فقط، لا تُمنح للأدمن') : toggle(member, perm.id, !on))}
                  />
                </div>
              );
            })}
          </div>
        ))}
      </StateView>
    </>
  );
}

function Audit() {
  const [entries] = useLoad<AuditEntry[]>(() => data.audit());
  return (
    <>
      <h1>سجل التدقيق</h1>
      <p className="sub">كل عملية حساسة مسجلة: منو سواها ومتى، ولا تُحذف.</p>
      <div className="panel audit">
        <StateView load={entries} empty={(v) => v.length === 0}>
          {(list) => list.map((e) => (
            <div className="perm" key={e.id}>
              <span><b>{e.action}</b> — {e.detail}</span>
              <span>{e.when} · {e.actor}</span>
            </div>
          ))}
        </StateView>
      </div>
    </>
  );
}
