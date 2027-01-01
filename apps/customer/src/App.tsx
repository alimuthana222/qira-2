import { useMemo, useState } from 'react';
import { Logo } from './components/Logo';
import { mockAdapter, TEMPLATES, PACKAGES } from './data';
import type { Guest, Invitation, TemplateId, Wording } from './data';

type Screen = 'home' | 'invitations' | 'editor' | 'guests' | 'rsvp' | 'qr' | 'billing';
const NAV: { id: Screen; label: string }[] = [
  { id: 'home', label: 'نظرة عامة' }, { id: 'invitations', label: 'دعواتي' },
  { id: 'editor', label: 'تحرير الدعوة' }, { id: 'guests', label: 'الضيوف' },
  { id: 'rsvp', label: 'تأكيد الحضور' }, { id: 'qr', label: 'الدخول QR' },
  { id: 'billing', label: 'الباقة والدفع' },
];
const ACCENTS = ['#8C4A5B', '#743C4C', '#2A1B22', '#A79FA3'];

export default function App() {
  const [authed, setAuthed] = useState(false);
  const [signup, setSignup] = useState(false);
  const [screen, setScreen] = useState<Screen>('home');
  const [invs, setInvs] = useState<Invitation[]>(() => mockAdapter.invitations());
  const [selId, setSelId] = useState('inv-1');
  const [guests, setGuests] = useState<Guest[]>(() => mockAdapter.guests());
  const [toast, setToast] = useState('');
  const [receipt, setReceipt] = useState<'بانتظار الرفع' | 'قيد المراجعة' | 'مقبول'>('قيد المراجعة');
  const inv = invs.find((i) => i.id === selId) ?? invs[0];
  const w = inv.wording;
  const locked = inv.status === 'مقفلة التحرير' || inv.status === 'منتهية';
  const say = (m: string) => { setToast(m); setTimeout(() => setToast(''), 2600); };
  const patchInv = (p: Partial<Invitation>) => setInvs((s) => s.map((i) => i.id === inv.id ? { ...i, ...p } : i));
  const patchW = (p: Partial<Wording>) => patchInv({ wording: { ...w, ...p } });
  const stats = useMemo(() => ({
    confirmed: guests.filter((g) => g.rsvp === 'أكّد').length,
    declined: guests.filter((g) => g.rsvp === 'اعتذر').length,
    pending: guests.filter((g) => g.rsvp === 'بانتظار الرد').length,
    companions: guests.filter((g) => g.rsvp === 'أكّد').reduce((a, g) => a + g.companions, 0),
    checked: guests.filter((g) => g.checkedIn).length,
  }), [guests]);
  const tpl = TEMPLATES.find((t) => t.id === inv.template)!;
  const pkg = PACKAGES.find((p) => p.id === inv.pkg)!;

  if (!authed) return (
    <div className="auth">
      <div className="auth-card">
        <Logo />
        <h1>{signup ? 'أنشئا حسابكما' : 'أهلًا بعودتكما'}</h1>
        <p className="muted">لوحة تحكم الزبائن — تصميم تجريبي ببيانات وهمية، غير مربوطة بالباك إند بعد.</p>
        {signup && <label>الاسم<input placeholder="اسم العروسين" /></label>}
        <label>البريد الإلكتروني<input type="email" placeholder="name@example.com" dir="ltr" /></label>
        <label>كلمة المرور<input type="password" placeholder="••••••••" /></label>
        <button className="primary big" onClick={() => setAuthed(true)}>{signup ? 'إنشاء الحساب (تجريبي)' : 'تسجيل الدخول (تجريبي)'}</button>
        <button className="ghost" onClick={() => setSignup(!signup)}>{signup ? 'عندكما حساب؟ سجّلا الدخول' : 'جديدان على قِرى؟ أنشئا حسابًا'}</button>
        <p className="fine">عند الربط الحقيقي: تحقق بالبريد قبل الإجراءات المحمية، واسترداد آمن لكلمة المرور.</p>
      </div>
    </div>
  );

  return (
    <div className="shell">
      <aside>
        <Logo light />
        <p className="side-note">حساب الزبائن · تجريبي</p>
        <nav>{NAV.map((n) => <button key={n.id} className={screen === n.id ? 'on' : ''} onClick={() => setScreen(n.id)}>{n.label}</button>)}</nav>
        <button className="ghost light" onClick={() => setAuthed(false)}>تسجيل الخروج</button>
      </aside>
      <main>
        <header>
          <div><h1>{NAV.find((n) => n.id === screen)?.label}</h1><p className="muted">{inv.title} · {tpl.name} · باقة {pkg.name} · {inv.status}</p></div>
          <a className="primary btn" href={tpl.preview} target="_blank" rel="noreferrer">معاينة حية</a>
        </header>
        {locked && <div className="banner warn">هذه الدعوة {inv.status}: التحرير مقفل قبل ساعة من الحفل ولا يُفتح، وتنتهي الدعوة بعد الحفل بـ٧٢ ساعة (التمديد +١٦٨ ساعة قبل الانتهاء).</div>}
        {inv.status === 'مسودة' && <div className="banner">مسودة غير منشورة — عدّلا بحرية ثم انشرا عندما تجهز.</div>}

        {screen === 'home' && <>
          <section className="grid cards">
            <Stat label="ضيوف أكّدوا" value={stats.confirmed} sub={`ومعهم ${stats.companions} مرافقًا`} />
            <Stat label="بانتظار الرد" value={stats.pending} sub="أرسلا تذكيرًا لطيفًا" />
            <Stat label="اعتذروا" value={stats.declined} sub="لا يُسمح لهم بالدخول QR" />
            <Stat label="سعة الباقة" value={inv.capacity || 'رابط عام'} sub={inv.pkg === 'starter' ? 'بدون مقاعد فردية' : `من ${inv.capacity} دعوة`} />
          </section>
          <section className="panel"><h2>الموعد القادم</h2>
            <p className="big-line">{w.bride} و{w.groom} — {w.dateLabel}، {w.timeLabel}</p>
            <p className="muted">{w.venueType} {w.venueName}، {w.venueAddress} · {inv.lockAt} · {inv.expiresAt}</p>
            <div className="row"><button className="primary" onClick={() => setScreen('editor')}>تحرير الدعوة</button><button onClick={() => setScreen('guests')}>إدارة الضيوف</button><button onClick={() => setScreen('billing')}>الباقة والدفع</button></div>
          </section>
        </>}

        {screen === 'invitations' && <section className="grid">
          {invs.map((i) => <article key={i.id} className={`panel inv ${i.id === selId ? 'sel' : ''}`}>
            <h2>{i.title}</h2><p className="muted">{TEMPLATES.find((t) => t.id === i.template)?.name} · {PACKAGES.find((p) => p.id === i.pkg)?.name} · {i.status}</p>
            <p>{i.eventAt}</p><p className="muted">{i.lockAt} · {i.expiresAt}</p>
            <div className="row"><button className="primary" onClick={() => { setSelId(i.id); setScreen('editor'); }}>فتح وتحرير</button>
            <a className="btn" href={TEMPLATES.find((t) => t.id === i.template)?.preview} target="_blank" rel="noreferrer">معاينة</a></div>
          </article>)}
          <article className="panel inv dashed"><h2>دعوة جديدة</h2><p className="muted">حدث واحد لكل طلب. اختارا قالبًا وباقة وابدآ بالنص الجاهز.</p>
            <button className="primary" onClick={() => say('إنشاء الطلب يرتبط بالباك إند لاحقًا')}>ابدآ دعوة جديدة</button></article>
        </section>}

        {screen === 'editor' && <section className="editor">
          <div className="panel form">
            <h2>تحرير كامل للدعوة</h2>
            <p className="muted">النص جاهز من قِرى، وعدّلا ما تحبّان فقط. المعاينة تتحدث أثناء الكتابة.</p>
            <fieldset disabled={locked}>
              <h3>القالب</h3>
              <div className="tpls">{TEMPLATES.map((t) => <button key={t.id} className={inv.template === t.id ? 'tpl on' : 'tpl'} onClick={() => patchInv({ template: t.id as TemplateId })}><strong>{t.name}</strong><span>{t.desc}</span></button>)}</div>
              <h3>العروسان والحكاية</h3>
              <div className="two"><Field label="اسم العروس" value={w.bride} onChange={(v) => patchW({ bride: v })} /><Field label="اسم العريس" value={w.groom} onChange={(v) => patchW({ groom: v })} /></div>
              <Field label="عنوان الحكاية" value={w.storyTitle} onChange={(v) => patchW({ storyTitle: v })} />
              <label>نص الحكاية<textarea rows={4} value={w.story} onChange={(e) => patchW({ story: e.target.value })} /></label>
              <h3>الموعد</h3>
              <div className="two"><Field label="التاريخ" value={w.dateLabel} onChange={(v) => patchW({ dateLabel: v })} /><Field label="الوقت" value={w.timeLabel} onChange={(v) => patchW({ timeLabel: v })} /></div>
              <h3>المكان</h3>
              <div className="seg">{(['قاعة', 'بيت'] as const).map((t) => <button key={t} className={w.venueType === t ? 'on' : ''} onClick={() => patchW({ venueType: t })}>{t}</button>)}</div>
              <Field label={w.venueType === 'بيت' ? 'اسم البيت / صاحب الدعوة' : 'اسم القاعة'} value={w.venueName} onChange={(v) => patchW({ venueName: v })} />
              <Field label="العنوان" value={w.venueAddress} onChange={(v) => patchW({ venueAddress: v })} />
              <Field label="رابط الخريطة" value={w.mapUrl} onChange={(v) => patchW({ mapUrl: v })} />
              <h3>نصوص الضيف وتأكيد الحضور</h3>
              <Field label="تحية الضيف" value={w.guestGreeting} onChange={(v) => patchW({ guestGreeting: v })} />
              <Field label="عنوان تأكيد الحضور" value={w.rsvpTitle} onChange={(v) => patchW({ rsvpTitle: v })} />
              <label>نص تأكيد الحضور<textarea rows={3} value={w.rsvpText} onChange={(e) => patchW({ rsvpText: e.target.value })} /></label>
              <label>عدد المرافقين المسموح لكل ضيف<input type="number" min={0} max={10} value={w.companionsAllowance} onChange={(e) => patchW({ companionsAllowance: Number(e.target.value) })} /></label>
              <Field label="سطر الختام" value={w.footer} onChange={(v) => patchW({ footer: v })} />
              <h3>لون التمييز — داخل هوية قِرى</h3>
              <div className="swatches">{ACCENTS.map((c) => <button key={c} aria-label={c} className={w.accent === c ? 'sw on' : 'sw'} style={{ background: c }} onClick={() => patchW({ accent: c })} />)}</div>
            </fieldset>
            <div className="row sticky">
              <button onClick={() => { patchInv({ status: 'مسودة' }); say('حُفظت المسودة (تجريبي)'); }} disabled={locked}>حفظ مسودة</button>
              <button className="primary" onClick={() => { patchInv({ status: 'منشورة' }); say('نُشرت الدعوة (تجريبي)'); }} disabled={locked}>نشر الدعوة</button>
              <a className="btn" href={tpl.preview} target="_blank" rel="noreferrer">معاينة القالب الحية</a>
            </div>
          </div>
          <div className="phone" style={{ ['--accent' as string]: w.accent }}>
            <p className="phone-tag">معاينة حية — {tpl.name}</p>
            <Logo />
            <p className="greet">{w.guestGreeting} — أحمد حسن</p>
            <h2 className="couple">{w.bride} <span>و</span> {w.groom}</h2>
            <h3>{w.storyTitle}</h3><p>{w.story}</p>
            <hr /><p className="date">{w.dateLabel}<br />{w.timeLabel}</p>
            <p>{w.venueType} {w.venueName}<br /><span className="muted">{w.venueAddress}</span></p>
            <a href={w.mapUrl} target="_blank" rel="noreferrer">هذا طريق المكان على الخريطة</a>
            <hr /><h3>{w.rsvpTitle}</h3><p>{w.rsvpText}</p>
            <p className="muted">مرافقون حتى {w.companionsAllowance}</p>
            <div className="row center"><button className="primary">أحضر وأشهد</button><button>أعتذر بأسف</button></div>
            <p className="fine">{w.footer}</p>
          </div>
        </section>}

        {screen === 'guests' && <Guests guests={guests} setGuests={setGuests} inv={inv} say={say} />}
        {screen === 'rsvp' && <section className="panel"><h2>إحصائيات تأكيد الحضور</h2>
          <div className="grid cards"><Stat label="أكّدوا" value={stats.confirmed} sub={`+ ${stats.companions} مرافقًا`} /><Stat label="اعتذروا" value={stats.declined} sub="" /><Stat label="بانتظار الرد" value={stats.pending} sub="" /><Stat label="حضروا فعليًا" value={stats.checked} sub="بمسح QR" /></div>
          <div className="bar"><i style={{ width: `${guests.length ? (stats.confirmed / guests.length) * 100 : 0}%` }} /></div>
          <p className="muted">{inv.pkg === 'starter' ? 'الأساسية: رابط عام، الضيف يكتب اسمه ومرافقيه عند التأكيد.' : 'رابط خاص لكل ضيف واسمه مكتوب داخل الدعوة مسبقًا، لا يكتبه بنفسه.'}</p>
          <button className="primary" onClick={() => say('تصدير Excel/PDF للملكية — تجريبي')}>تصدير القائمة</button></section>}

        {screen === 'qr' && <section className="panel"><h2>دخول يوم الحفل</h2>
          {inv.pkg === 'starter' ? <p>باقة الأساسية بلا QR ولا روابط خاصة — التأكيد والمرافقون عبر الرابط العام.</p> : <>
            <p className="muted">QR لكل ضيف أكّد حضوره، يُستخدم مرة واحدة. المعتذر أو غير المؤكد يُرفض حتى لو كان الرمز صحيحًا، والتكرار يقول «تم تسجيل الدخول سابقًا».</p>
            <div className="qr-grid">{guests.map((g) => <article key={g.id} className="qr-card"><div className="qr" aria-hidden>{Array.from({ length: 81 }, (_, i) => <i key={i} className={(i * 7 + g.name.length * 13) % 3 ? 'f' : ''} />)}</div>
              <strong>{g.name}</strong><span className="muted">{g.rsvp} · مرافقون {g.companions}</span>
              <span className={g.checkedIn ? 'pill ok' : 'pill'}>{g.checkedIn ? 'دخل' : g.rsvp === 'أكّد' ? 'بانتظار الدخول' : 'لا دخول'}</span></article>)}</div></>}
        </section>}

        {screen === 'billing' && <section className="grid">
          <div className="panel"><h2>الباقة الحالية — {pkg.name}</h2><p className="big-line">{pkg.price}</p><p className="muted">{pkg.note}. كل القوالب متاحة في كل الباقات.</p>
            <h3>إضافات</h3>
            <Row label="+١٠٠ دعوة إضافية" price="٥٬٠٠٠ د.ع" disabled={inv.pkg === 'starter'} onClick={() => say('أُضيفت للطلب (تجريبي)')} />
            <Row label="تصميم خاص" price="١٥٬٠٠٠ د.ع" onClick={() => say('أُضيفت للطلب (تجريبي)')} />
            <Row label="تمديد الدعوة +١٦٨ ساعة" price="٥٬٠٠٠ د.ع" onClick={() => say('أُضيفت للطلب (تجريبي)')} />
          </div>
          <div className="panel"><h2>الدفع والوصل</h2>
            <p className="muted">دفع يدوي عبر SuperQi أو Zain Cash، والتفعيل بعد مراجعة الوصل وقبوله. الوصل خاص ولا يظهر للضيوف.</p>
            <div className="seg"><button className="on">SuperQi</button><button>Zain Cash</button></div>
            <label className="upload">رفع صورة الوصل<input type="file" accept="image/*" onChange={() => { setReceipt('قيد المراجعة'); say('رُفع الوصل — قيد المراجعة (تجريبي)'); }} /></label>
            <p>حالة الوصل: <strong>{receipt}</strong></p>
            <button onClick={() => setReceipt('مقبول')}>محاكاة قبول الوصل</button>
          </div>
        </section>}
        {toast && <div className="toast">{toast}</div>}
      </main>
    </div>
  );
}
function Stat({ label, value, sub }: { label: string; value: React.ReactNode; sub: string }) {
  return <article className="panel stat"><span>{label}</span><strong>{value}</strong><small>{sub}</small></article>;
}
function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return <label>{label}<input value={value} onChange={(e) => onChange(e.target.value)} /></label>;
}
function Row({ label, price, onClick, disabled }: { label: string; price: string; onClick: () => void; disabled?: boolean }) {
  return <div className="addon"><span>{label}<small>{price}</small></span><button disabled={disabled} onClick={onClick}>{disabled ? 'للمميزة والملكية' : 'إضافة'}</button></div>;
}
function Guests({ guests, setGuests, inv, say }: { guests: Guest[]; setGuests: React.Dispatch<React.SetStateAction<Guest[]>>; inv: Invitation; say: (m: string) => void }) {
  const [name, setName] = useState(''); const [group, setGroup] = useState('العائلة'); const [q, setQ] = useState('');
  const list = guests.filter((g) => g.name.includes(q));
  return <section className="panel"><h2>قائمة الضيوف</h2>
    <p className="muted">{inv.pkg === 'starter' ? 'الأساسية: رابط عام واحد يشاركه الجميع، والضيف يكتب اسمه عند التأكيد. لا روابط خاصة ولا QR.' : `رابط خاص لكل ضيف باسمه مكتوبًا مسبقًا. المقاعد ${guests.length} من ${inv.capacity} — كل ضيف مقعد، والمرافقون لا يستهلكون مقاعد.`}</p>
    <div className="row wrap">
      <input placeholder="بحث بالاسم" value={q} onChange={(e) => setQ(e.target.value)} />
      <input placeholder="اسم ضيف جديد" value={name} onChange={(e) => setName(e.target.value)} />
      <select value={group} onChange={(e) => setGroup(e.target.value)}><option>العائلة</option><option>الأصدقاء</option><option>العمل</option></select>
      <button className="primary" onClick={() => { if (!name.trim()) return; setGuests((s) => [...s, { id: `g${Date.now()}`, name: name.trim(), group, rsvp: 'بانتظار الرد', companions: 0, checkedIn: false }]); setName(''); say('أُضيف الضيف (تجريبي)'); }}>إضافة ضيف</button>
      <label className="btn">استيراد Excel<input type="file" hidden accept=".xlsx,.csv" onChange={() => say('استُوردت القائمة (تجريبي)')} /></label>
    </div>
    <div className="table">{list.map((g) => <div key={g.id} className="trow"><strong>{g.name}</strong><span>{g.group}</span><span className="pill">{g.rsvp}</span><span>مرافقون {g.companions}</span>
      {inv.pkg !== 'starter' && <button onClick={() => { navigator.clipboard?.writeText(`https://qira-iq.me/i/${inv.id}/${g.id}`); say(`نُسخ الرابط الخاص بـ${g.name}`); }}>نسخ الرابط الخاص</button>}
      <button className="danger" onClick={() => setGuests((s) => s.filter((x) => x.id !== g.id))}>حذف</button></div>)}
      {!list.length && <p className="muted">لا ضيوف مطابقين.</p>}</div>
  </section>;
}
