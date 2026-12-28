import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight, ArrowUpRight, Search, Sparkles, GraduationCap, Trophy, Globe2,
  Target, BrainCircuit, CalendarDays, ShieldCheck, Zap, Menu, X, Languages,
  LayoutDashboard, Compass, Bookmark, ClipboardList, UserRound, LogOut,
  Plus, CheckCircle2, AlertCircle, ExternalLink, Clock3, Settings, LoaderCircle
} from 'lucide-react'
import { supabase, isSupabaseConfigured, INTERESTS, SKILLS, calculateMatch, checkEligibility } from './lib'

const demoOpportunities = [
  {
    id: 'demo-ai-research', title: 'AI & Data Science Research Challenge',
    organization: 'Example opportunity — replace with verified listing',
    category: 'Competition', format: 'Online', funding: 'Check official source',
    description: 'A demonstration record showing how a verified opportunity will appear. This is not a real open application.',
    interest_tags: ['Artificial Intelligence', 'Programming', 'Science & Research'],
    skill_tags: ['Python', 'Research', 'Problem Solving'], min_age: null, max_age: null,
    education_level: 'Any', country_restrictions: [], deadline: null,
    official_url: 'https://example.org', verified_at: null, is_demo: true
  },
  {
    id: 'demo-robotics', title: 'Student Robotics Innovation Program',
    organization: 'Example opportunity — replace with verified listing',
    category: 'Program', format: 'Hybrid', funding: 'Check official source',
    description: 'A demonstration record for the opportunity catalogue. Do not rely on it for an application.',
    interest_tags: ['Robotics', 'Engineering', 'Electronics'],
    skill_tags: ['Robotics', 'MicroPython', 'Electronics'], min_age: null, max_age: null,
    education_level: 'Any', country_restrictions: [], deadline: null,
    official_url: 'https://example.org', verified_at: null, is_demo: true
  }
]

const labels = {
  en: {
    home:'Overview', discover:'Discover opportunities', saved:'Saved', tracker:'Application tracker', profile:'My profile',
    signIn:'Sign in', signUp:'Create account', signOut:'Sign out', email:'Email address', password:'Password',
    name:'Full name', welcome:'Find your next opportunity.', subtitle:'A clearer path from your interests to meaningful opportunities.',
    start:'Build my profile', explore:'Explore opportunities', yourMatches:'Your opportunity matches',
    complete:'Complete your student profile to get more relevant recommendations.',
    interests:'Interests', skills:'Skills', education:'Education level', country:'Country', age:'Age',
    save:'Save opportunity', savedLabel:'Saved', apply:'Official website', match:'Profile match',
    eligibility:'Eligibility check', unknown:'Needs confirmation', met:'Looks compatible', notMet:'Possible mismatch',
    search:'Search opportunities...', all:'All categories', scholarships:'Scholarships', competitions:'Competitions',
    programs:'Programs', training:'Training', noResults:'No matching opportunities found.',
    noSaved:'No saved opportunities yet.', noApps:'No applications tracked yet.',
    status:'Application status', deadline:'Deadline', notes:'Notes', addTracker:'Track application',
    editProfile:'Edit profile', saveProfile:'Save profile', profileSaved:'Profile saved.',
    onboardingTitle:'Let’s get to know you.', onboardingDesc:'Your answers help us find opportunities relevant to your goals.',
    step:'Step', next:'Continue', back:'Back', finish:'Save my profile', chooseInterests:'What are you interested in?',
    chooseSkills:'Which skills do you currently have?', educationQuestion:'What is your current education level?',
    countryQuestion:'Where do you study?', ageQuestion:'How old are you?', goalQuestion:'What are you looking for?',
    goals:['Scholarships','Competitions','Training programs','Leadership programs','Research opportunities','Volunteering'],
    highSchool:'Secondary school', university:'University', graduate:'Graduate', other:'Other',
    demoNotice:'Demo records are illustrative only. Replace them with verified opportunities before relying on them.',
    setupTitle:'Connect your Supabase project', setupText:'The app is ready, but account creation and cloud storage need your own Supabase project settings.',
    setupSteps:'Open the project README and follow the Supabase setup steps. Until then, you can explore the preview mode.',
    preview:'Continue in preview mode', previewNotice:'Preview mode: data is stored only in this browser. It is not a real account and will not sync across devices.',
    loginRequired:'Sign in to use your cloud profile.', authError:'Something went wrong. Please check your details and try again.',
    noAccount:'No account yet?', haveAccount:'Already have an account?', passwordHint:'At least 8 characters',
    source:'Source', verified:'Last verified', notVerified:'Not verified yet', why:'Why this matches',
    noGuarantee:'Eligibility checks are informational only. Always confirm every condition with the official organizer.',
    profileBasics:'Basic information', onboardingProgress:'Your profile setup', empty:'Nothing here yet.',
    addNote:'Add a note about this application', updateStatus:'Update status', applied:'Applied', preparing:'Preparing',
    accepted:'Accepted', rejected:'Not selected', notStarted:'Not started', remove:'Remove', language:'العربية',
    assistant:'Opportunity assistant', assistantText:'Ask questions about how matching and eligibility work. This preview does not contact an AI service.',
    footer:'Find your opportunity. Build your future.', loading:'Loading...', noDeadline:'Not listed',
    loginTitle:'Welcome back', registerTitle:'Create your account', dashboard:'Dashboard',
    privacy:'We only ask for information needed to personalize opportunity discovery. Do not enter sensitive personal information.',
    missingConfig:'Supabase is not connected yet. Preview mode is active.'
  },
  ar: {
    home:'نظرة عامة', discover:'اكتشف الفرص', saved:'الفرص المحفوظة', tracker:'متابعة التقديم', profile:'ملفي الشخصي',
    signIn:'تسجيل الدخول', signUp:'إنشاء حساب', signOut:'تسجيل الخروج', email:'البريد الإلكتروني', password:'كلمة المرور',
    name:'الاسم', welcome:'اكتشف فرصتك القادمة.', subtitle:'طريق أوضح من اهتماماتك إلى الفرص المناسبة لطموحك.',
    start:'أنشئ ملفي الشخصي', explore:'اكتشف الفرص', yourMatches:'الفرص الأقرب لملفك',
    complete:'أكمل ملفك الشخصي للحصول على ترشيحات أكثر ملاءمة.',
    interests:'الاهتمامات', skills:'المهارات', education:'المرحلة التعليمية', country:'الدولة', age:'العمر',
    save:'احفظ الفرصة', savedLabel:'محفوظة', apply:'الموقع الرسمي', match:'مدى التوافق',
    eligibility:'فحص الأهلية', unknown:'يحتاج إلى تأكيد', met:'متوافق مبدئيًا', notMet:'احتمال عدم التوافق',
    search:'ابحث عن الفرص...', all:'كل التصنيفات', scholarships:'منح دراسية', competitions:'مسابقات',
    programs:'برامج', training:'تدريب', noResults:'لم نعثر على فرص مطابقة.',
    noSaved:'لا توجد فرص محفوظة بعد.', noApps:'لم تضف طلبات تقديم للمتابعة بعد.',
    status:'حالة التقديم', deadline:'آخر موعد', notes:'ملاحظات', addTracker:'تابع التقديم',
    editProfile:'تعديل الملف', saveProfile:'حفظ الملف', profileSaved:'تم حفظ الملف.',
    onboardingTitle:'خلينا نتعرف عليك.', onboardingDesc:'إجاباتك تساعدنا في العثور على فرص مرتبطة بأهدافك.',
    step:'الخطوة', next:'التالي', back:'السابق', finish:'حفظ ملفي', chooseInterests:'ما المجالات التي تهتم بها؟',
    chooseSkills:'ما المهارات التي تمتلكها حاليًا؟', educationQuestion:'ما مرحلتك التعليمية؟',
    countryQuestion:'في أي دولة تدرس؟', ageQuestion:'كم عمرك؟', goalQuestion:'ما نوع الفرص التي تبحث عنها؟',
    goals:['منح دراسية','مسابقات','برامج تدريبية','برامج قيادية','فرص بحث علمي','تطوع'],
    highSchool:'المرحلة الثانوية', university:'الجامعة', graduate:'خريج', other:'أخرى',
    demoNotice:'السجلات المعروضة تجريبية للتوضيح فقط. استبدلها بفرص موثقة قبل الاعتماد عليها.',
    setupTitle:'اربط مشروع Supabase', setupText:'التطبيق جاهز، لكن إنشاء الحسابات وحفظ البيانات سحابيًا يحتاج إعدادات مشروع Supabase الخاص بك.',
    setupSteps:'افتح ملف README واتبع خطوات إعداد Supabase. يمكنك حاليًا تجربة وضع المعاينة.',
    preview:'المتابعة بوضع المعاينة', previewNotice:'وضع المعاينة: البيانات تُحفظ في هذا المتصفح فقط، وليست حسابًا حقيقيًا ولا تتزامن بين الأجهزة.',
    loginRequired:'سجل الدخول لاستخدام ملفك السحابي.', authError:'حدثت مشكلة. راجع البيانات وحاول مرة أخرى.',
    noAccount:'ليس لديك حساب؟', haveAccount:'لديك حساب بالفعل؟', passwordHint:'8 أحرف على الأقل',
    source:'المصدر', verified:'آخر تحقق', notVerified:'لم يتم التحقق بعد', why:'لماذا تناسبك؟',
    noGuarantee:'فحص الأهلية إرشادي فقط. تأكد دائمًا من جميع الشروط لدى الجهة المنظمة.',
    profileBasics:'المعلومات الأساسية', onboardingProgress:'إعداد ملفك', empty:'لا يوجد شيء هنا بعد.',
    addNote:'أضف ملاحظة عن طلب التقديم', updateStatus:'تحديث الحالة', applied:'تم التقديم', preparing:'قيد التجهيز',
    accepted:'تم القبول', rejected:'لم يتم الاختيار', notStarted:'لم أبدأ', remove:'حذف', language:'English',
    assistant:'مساعد الفرص', assistantText:'يمكنك استكشاف طريقة عمل المطابقة والأهلية. هذه المعاينة لا تتصل بخدمة ذكاء اصطناعي.',
    footer:'اكتشف فرصتك. ابنِ مستقبلك.', loading:'جارٍ التحميل...', noDeadline:'غير محدد',
    loginTitle:'مرحبًا بعودتك', registerTitle:'أنشئ حسابك', dashboard:'لوحة التحكم',
    privacy:'نطلب فقط المعلومات اللازمة لتخصيص اكتشاف الفرص. لا تدخل معلومات شخصية حساسة.',
    missingConfig:'لم يتم ربط Supabase بعد. وضع المعاينة يعمل الآن.'
  }
}

function readLocal(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}

export default function App() {
  const [lang, setLang] = useState('en')
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [opportunities, setOpportunities] = useState([])
  const [savedIds, setSavedIds] = useState([])
  const [applications, setApplications] = useState([])
  const [view, setView] = useState('home')
  const [authMode, setAuthMode] = useState('login')
  const [auth, setAuth] = useState({ email:'', password:'', name:'' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [onboardingStep, setOnboardingStep] = useState(0)
  const [draft, setDraft] = useState({ full_name:'', age:'', country:'', education_level:'Secondary school', interests:[], skills:[], goals:[] })
  const t = labels[lang]
  const ar = lang === 'ar'
  const userId = session?.user?.id || 'preview-user'

  useEffect(() => {
    setSavedIds(readLocal('oos_saved', []))
    setApplications(readLocal('oos_apps', []))
    setProfile(readLocal('oos_profile', null))
    setOpportunities(demoOpportunities)
    if (isSupabaseConfigured) {
      supabase.auth.getSession().then(({ data }) => setSession(data.session))
      const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => setSession(nextSession))
      return () => listener.subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!session || !supabase) return
    let active = true
    async function loadCloud() {
      const [{ data: p }, { data: opps }, { data: saved }, { data: apps }] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', session.user.id).maybeSingle(),
        supabase.from('opportunities').select('*').eq('is_published', true).order('deadline', { ascending: true }),
        supabase.from('saved_opportunities').select('opportunity_id').eq('user_id', session.user.id),
        supabase.from('applications').select('*').eq('user_id', session.user.id).order('created_at', { ascending: false })
      ])
      if (!active) return
      if (p) setProfile(p)
      if (opps?.length) setOpportunities(opps)
      if (saved) setSavedIds(saved.map(x => x.opportunity_id))
      if (apps) setApplications(apps.map(a => ({ ...a, status: ({ not_started:'Not started', preparing:'Preparing', applied:'Applied', accepted:'Accepted', not_selected:'Not selected' })[a.status] || a.status })))
    }
    loadCloud()
    return () => { active = false }
  }, [session])

  const profileComplete = Boolean(profile?.interests?.length && profile?.skills?.length && profile?.education_level)
  const matches = useMemo(() => opportunities.map(o => ({ ...o, match: calculateMatch(profile, o), eligibility: checkEligibility(profile, o) })).sort((a,b) => b.match.score-a.match.score), [opportunities, profile])
  const filtered = matches.filter(o => {
    const q = search.toLowerCase()
    const matchesText = `${o.title} ${o.organization} ${o.description} ${o.category}`.toLowerCase().includes(q)
    const matchesCategory = category === 'All' || o.category === category
    return matchesText && matchesCategory
  })

  const persistProfile = async (next) => {
    setProfile(next); localStorage.setItem('oos_profile', JSON.stringify(next))
    if (session && supabase) {
      const { error: e } = await supabase.from('profiles').upsert({ ...next, id: session.user.id, email: session.user.email, updated_at: new Date().toISOString() })
      if (e) throw e
    }
  }

  const submitAuth = async (e) => {
    e.preventDefault(); setBusy(true); setError('')
    try {
      if (!isSupabaseConfigured) {
        setNotice(t.previewNotice)
        setProfile(readLocal('oos_profile', { full_name: auth.name || 'Student', interests:[], skills:[], goals:[], education_level:'Secondary school' }))
        setView('onboarding'); setOnboardingStep(0)
      } else if (authMode === 'register') {
        const { data, error: e2 } = await supabase.auth.signUp({ email:auth.email, password:auth.password, options:{ data:{ full_name:auth.name } } })
        if (e2) throw e2
        if (data.session) { setSession(data.session); setView('onboarding') }
        else setNotice('Account created. Check your email to confirm, then sign in.')
      } else {
        const { data, error: e2 } = await supabase.auth.signInWithPassword({ email:auth.email, password:auth.password })
        if (e2) throw e2
        setSession(data.session); setView('home')
      }
    } catch (e2) { setError(e2.message || t.authError) }
    finally { setBusy(false) }
  }

  const saveProfile = async () => {
    setBusy(true); setError('')
    try {
      const next = { ...draft, age: draft.age ? Number(draft.age) : null, full_name: draft.full_name || session?.user?.user_metadata?.full_name || 'Student' }
      await persistProfile(next)
      setNotice(t.profileSaved); setView('home')
    } catch (e) { setError(e.message || t.authError) }
    finally { setBusy(false) }
  }

  const toggleArray = (field, value) => setDraft(old => ({ ...old, [field]: old[field].includes(value) ? old[field].filter(x => x !== value) : [...old[field], value] }))

  const toggleSaved = async (opp) => {
    const exists = savedIds.includes(opp.id)
    const next = exists ? savedIds.filter(x => x !== opp.id) : [...savedIds, opp.id]
    setSavedIds(next); localStorage.setItem('oos_saved', JSON.stringify(next))
    if (session && supabase && !opp.is_demo) {
      if (exists) await supabase.from('saved_opportunities').delete().eq('user_id', session.user.id).eq('opportunity_id', opp.id)
      else await supabase.from('saved_opportunities').insert({ user_id:session.user.id, opportunity_id:opp.id })
    }
  }

  const track = async (opp) => {
    const existing = applications.find(a => a.opportunity_id === opp.id)
    if (existing) { setNotice('This opportunity is already in your tracker.'); return }
    const item = { id: crypto.randomUUID(), opportunity_id:opp.id, title:opp.title, status:'Preparing', notes:'', created_at:new Date().toISOString() }
    const next = [item, ...applications]; setApplications(next); localStorage.setItem('oos_apps', JSON.stringify(next))
    if (session && supabase && !opp.is_demo) {
      const { data, error:e } = await supabase.from('applications').insert({ user_id:session.user.id, opportunity_id:opp.id, status:'preparing' }).select().single()
      if (e) setError(e.message)
      else setApplications(old => old.map(x => x.id === item.id ? { ...x, ...data, title:opp.title } : x))
    }
    setNotice('Added to your application tracker.')
  }

  const updateApplication = async (id, field, value) => {
    const next = applications.map(a => a.id === id ? { ...a, [field]:value } : a)
    setApplications(next); localStorage.setItem('oos_apps', JSON.stringify(next))
    if (session && supabase && !String(id).startsWith('demo')) { const dbValue = field === 'status' ? ({ 'Not started':'not_started', 'Preparing':'preparing', 'Applied':'applied', 'Accepted':'accepted', 'Not selected':'not_selected' })[value] : value; await supabase.from('applications').update({ [field]:dbValue }).eq('id', id).eq('user_id', session.user.id) }
  }

  const signOut = async () => {
    if (supabase) await supabase.auth.signOut()
    setSession(null); setView('home'); setProfile(null)
  }

  const navItems = [
    ['home', LayoutDashboard, t.home], ['discover', Compass, t.discover],
    ['saved', Bookmark, t.saved], ['tracker', ClipboardList, t.tracker], ['profile', UserRound, t.profile]
  ]

  const Button = ({ children, onClick, secondary=false, disabled=false, className='' }) => (
    <button disabled={disabled} onClick={onClick} className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${secondary ? 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50' : 'bg-blue-600 text-white shadow-lg shadow-blue-100 hover:bg-blue-700'} ${className}`}>{children}</button>
  )

  const OpportunityCard = ({ opp }) => (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex flex-wrap items-center gap-2"><span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700">{opp.category || 'Opportunity'}</span>{opp.is_demo && <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">Demo data</span>}</div>
          <h3 className="text-lg font-black text-slate-900">{opp.title}</h3>
          <p className="mt-1 text-sm text-slate-500">{opp.organization}</p>
        </div>
        <button onClick={() => toggleSaved(opp)} className={`rounded-xl border p-2.5 ${savedIds.includes(opp.id) ? 'border-blue-200 bg-blue-50 text-blue-600' : 'border-slate-200 text-slate-500 hover:bg-slate-50'}`} aria-label="Save opportunity"><Bookmark size={18} fill={savedIds.includes(opp.id) ? 'currentColor' : 'none'}/></button>
      </div>
      <p className="mt-4 text-sm leading-6 text-slate-600">{opp.description}</p>
      <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-slate-500">
        <span className="flex items-center gap-1.5"><Globe2 size={14}/>{opp.format || 'Not specified'}</span>
        <span className="flex items-center gap-1.5"><CalendarDays size={14}/>{opp.deadline || t.noDeadline}</span>
      </div>
      <div className="mt-4 rounded-xl bg-slate-50 p-3">
        <div className="flex items-center justify-between text-xs font-bold"><span>{t.match}</span><span className="text-blue-700">{opp.match.score}%</span></div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-blue-600" style={{ width:`${opp.match.score}%` }}/></div>
        <p className="mt-2 text-xs leading-5 text-slate-500">{opp.match.reasons.join(' · ')}</p>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button onClick={() => track(opp)}><Plus size={15}/>{t.addTracker}</Button>
        <Button secondary onClick={() => window.open(opp.official_url || '#', '_blank', 'noopener,noreferrer')}><ExternalLink size={15}/>{t.apply}</Button>
      </div>
      <details className="mt-4 border-t border-slate-100 pt-3">
        <summary className="cursor-pointer text-sm font-bold text-slate-700">{t.eligibility}</summary>
        <div className="mt-3 space-y-2">
          {opp.eligibility.map((c,i) => <div key={i} className="flex gap-2 text-xs"><span className={c.status==='met'?'text-emerald-600':c.status==='not_met'?'text-rose-600':'text-amber-600'}><CheckCircle2 size={15}/></span><div><b>{c.label}: </b>{c.detail}</div></div>)}
          <p className="text-xs leading-5 text-slate-500">{t.noGuarantee}</p>
        </div>
      </details>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-400"><span>{t.source}: {opp.official_url || 'Not provided'}</span><span>{t.verified}: {opp.verified_at || t.notVerified}</span></div>
    </article>
  )

  const renderOnboarding = () => {
    const steps = [
      { title:t.chooseInterests, field:'interests', options:INTERESTS, type:'multi' },
      { title:t.chooseSkills, field:'skills', options:SKILLS, type:'multi' },
      { title:t.educationQuestion, field:'education_level', options:['Secondary school','University','Graduate','Other'], type:'single' },
      { title:t.countryQuestion, field:'country', type:'country' },
      { title:t.ageQuestion, field:'age', type:'age' },
      { title:t.goalQuestion, field:'goals', options:t.goals, type:'multi' }
    ]
    const step = steps[onboardingStep]
    return <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-7"><p className="text-xs font-black uppercase tracking-widest text-blue-600">{t.onboardingProgress}</p><h1 className="mt-2 text-3xl font-black text-slate-950">{t.onboardingTitle}</h1><p className="mt-2 text-sm leading-6 text-slate-500">{t.onboardingDesc}</p></div>
      <div className="mb-7 h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-blue-600 transition-all" style={{width:`${((onboardingStep+1)/steps.length)*100}%`}}/></div>
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs font-bold text-blue-600">{t.step} {onboardingStep+1} / {steps.length}</p>
        <h2 className="mt-2 text-xl font-black text-slate-900">{step.title}</h2>
        {step.type==='multi' && <div className="mt-6 grid gap-2 sm:grid-cols-2">{step.options.map(opt => {const selected=draft[step.field].includes(opt);return <button key={opt} onClick={()=>toggleArray(step.field,opt)} className={`flex items-center justify-between rounded-xl border p-3 text-start text-sm font-semibold ${selected?'border-blue-300 bg-blue-50 text-blue-700':'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>{opt}<span>{selected?<CheckCircle2 size={17}/>:<span className="inline-block h-4 w-4 rounded-full border border-slate-300"/>}</span></button>})}</div>}
        {step.type==='single' && <div className="mt-6 grid gap-2 sm:grid-cols-2">{step.options.map(opt => <button key={opt} onClick={()=>setDraft(d=>({...d,[step.field]:opt}))} className={`rounded-xl border p-4 text-start text-sm font-bold ${draft[step.field]===opt?'border-blue-300 bg-blue-50 text-blue-700':'border-slate-200 text-slate-600'}`}>{opt}</button>)}</div>}
        {step.type==='country' && <input value={draft.country} onChange={e=>setDraft(d=>({...d,country:e.target.value}))} placeholder="e.g. Egypt" className="mt-6 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"/>}
        {step.type==='age' && <input type="number" min="13" max="100" value={draft.age} onChange={e=>setDraft(d=>({...d,age:e.target.value}))} placeholder="e.g. 15" className="mt-6 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"/>}
        {onboardingStep===0 && <div className="mt-5"><label className="mb-2 block text-sm font-bold">{t.name}</label><input value={draft.full_name} onChange={e=>setDraft(d=>({...d,full_name:e.target.value}))} placeholder="Your name" className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"/></div>}
        <div className="mt-8 flex justify-between"><Button secondary disabled={onboardingStep===0} onClick={()=>setOnboardingStep(s=>s-1)}>{t.back}</Button>{onboardingStep===steps.length-1?<Button onClick={saveProfile} disabled={busy}>{busy?<LoaderCircle className="animate-spin" size={16}/>:null}{t.finish}</Button>:<Button onClick={()=>setOnboardingStep(s=>s+1)}>{t.next}<ArrowRight size={16}/></Button>}</div>
      </div>
      <p className="mt-4 text-xs leading-5 text-slate-400">{t.privacy}</p>
    </div>
  }

  const renderAuth = () => <div className="mx-auto max-w-md px-4 py-14">
    <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
      <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white"><Zap/></div>
      <h1 className="text-2xl font-black text-slate-950">{authMode==='login'?t.loginTitle:t.registerTitle}</h1>
      <p className="mt-2 text-sm text-slate-500">{isSupabaseConfigured?'Use your account to access your student profile.':t.previewNotice}</p>
      <form onSubmit={submitAuth} className="mt-6 space-y-4">
        {authMode==='register' && <label className="block text-sm font-bold">{t.name}<input required value={auth.name} onChange={e=>setAuth(a=>({...a,name:e.target.value}))} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-blue-500"/></label>}
        <label className="block text-sm font-bold">{t.email}<input required type="email" value={auth.email} onChange={e=>setAuth(a=>({...a,email:e.target.value}))} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-blue-500"/></label>
        <label className="block text-sm font-bold">{t.password}<input required minLength={8} type="password" value={auth.password} onChange={e=>setAuth(a=>({...a,password:e.target.value}))} placeholder={t.passwordHint} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-blue-500"/></label>
        {error && <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
        <Button disabled={busy} className="w-full">{busy?<LoaderCircle size={16} className="animate-spin"/>:null}{authMode==='login'?t.signIn:t.signUp}</Button>
      </form>
      <p className="mt-5 text-center text-sm text-slate-500">{authMode==='login'?t.noAccount:t.haveAccount} <button onClick={()=>{setAuthMode(authMode==='login'?'register':'login');setError('')}} className="font-bold text-blue-600">{authMode==='login'?t.signUp:t.signIn}</button></p>
      {!isSupabaseConfigured && <Button secondary className="mt-4 w-full" onClick={()=>{setView('onboarding');setOnboardingStep(0);setNotice(t.previewNotice)}}>{t.preview}</Button>}
    </div>
  </div>

  const renderContent = () => {
    if (view==='auth') return renderAuth()
    if (view==='onboarding') return renderOnboarding()
    if (view==='profile') return <div className="mx-auto max-w-3xl px-4 py-10"><h1 className="text-3xl font-black">{t.profile}</h1><div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6"><p className="text-sm text-slate-500">{t.profileBasics}</p><p className="mt-2 text-xl font-black">{profile?.full_name || session?.user?.email || 'Student'}</p><p className="mt-2 text-sm text-slate-500">{profile?.country || '—'} · {profile?.education_level || '—'}</p><div className="mt-5"><b className="text-sm">{t.interests}</b><div className="mt-2 flex flex-wrap gap-2">{(profile?.interests||[]).map(x=><span key={x} className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">{x}</span>)}</div></div><div className="mt-5"><b className="text-sm">{t.skills}</b><div className="mt-2 flex flex-wrap gap-2">{(profile?.skills||[]).map(x=><span key={x} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">{x}</span>)}</div></div><Button className="mt-7" onClick={()=>{setDraft({...profile,age:profile?.age||'',country:profile?.country||'',interests:profile?.interests||[],skills:profile?.skills||[],goals:profile?.goals||[]});setOnboardingStep(0);setView('onboarding')}}>{t.editProfile}</Button></div></div>
    if (view==='saved') { const list=matches.filter(o=>savedIds.includes(o.id)); return <Page title={t.saved} subtitle={t.noSaved}>{list.length?<div className="grid gap-5 lg:grid-cols-2">{list.map(o=><OpportunityCard key={o.id} opp={o}/>)}</div>:<Empty text={t.noSaved}/>}</Page> }
    if (view==='tracker') return <Page title={t.tracker} subtitle={t.noApps}>{applications.length?<div className="space-y-3">{applications.map(a=><div key={a.id} className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex flex-wrap items-center justify-between gap-3"><b>{a.title || opportunities.find(o=>o.id===a.opportunity_id)?.title || 'Opportunity'}</b><select value={a.status} onChange={e=>updateApplication(a.id,'status',e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm">{['Not started','Preparing','Applied','Accepted','Not selected'].map(s=><option key={s}>{s}</option>)}</select></div><textarea value={a.notes||''} onChange={e=>updateApplication(a.id,'notes',e.target.value)} placeholder={t.addNote} className="mt-4 w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-blue-500"/></div>)}</div>:<Empty text={t.noApps}/>}</Page>
    const list = view==='discover' ? filtered : matches.slice(0,4)
    return <Page title={view==='discover'?t.discover:t.welcome} subtitle={view==='discover'?t.subtitle:t.subtitle}>
      {!profileComplete && <div className="mb-6 flex flex-col justify-between gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-5 sm:flex-row sm:items-center"><div><b className="text-blue-950">{t.complete}</b><p className="mt-1 text-xs text-blue-700">{t.onboardingDesc}</p></div><Button onClick={()=>{setDraft({...draft,...(profile||{})});setOnboardingStep(0);setView('onboarding')}}>{t.start}<ArrowRight size={16}/></Button></div>}
      {view==='discover' && <div className="mb-6 flex flex-col gap-3 sm:flex-row"><div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4"><Search size={18} className="text-slate-400"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder={t.search} className="w-full py-3 text-sm outline-none"/></div><select value={category} onChange={e=>setCategory(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"><option value="All">{t.all}</option>{['Scholarship','Competition','Program','Training'].map(c=><option key={c}>{c}</option>)}</select></div>}
      <div className="mb-5 flex items-center justify-between"><h2 className="text-xl font-black">{view==='discover'?t.discover:t.yourMatches}</h2><span className="text-xs text-slate-400">{list.length} results</span></div>
      <div className="grid gap-5 lg:grid-cols-2">{list.map(o=><OpportunityCard key={o.id} opp={o}/>)}</div>
      {!list.length && <Empty text={t.noResults}/>}
      <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-6 text-amber-900"><b>Data quality notice:</b> {t.demoNotice}</div>
    </Page>
  }

  function Page({title,subtitle,children}) { return <div className="mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:px-8"><p className="text-sm text-slate-500">{subtitle}</p><h1 className="mt-1 text-3xl font-black text-slate-950">{title}</h1><div className="mt-7">{children}</div></div> }
  function Empty({text}) { return <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center text-sm text-slate-500">{text}</div> }

  return <div dir={ar?'rtl':'ltr'} className="min-h-screen bg-slate-50 text-slate-900">
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <button onClick={()=>setView('home')} className="flex items-center gap-2"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white"><Zap size={21}/></span><span className="text-lg font-black">OPPORTUNITY<span className="text-blue-600">OS</span></span></button>
        <div className="hidden items-center gap-1 lg:flex">{navItems.map(([id,Icon,label])=><button key={id} onClick={()=>setView(id)} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold ${view===id?'bg-blue-50 text-blue-700':'text-slate-500 hover:bg-slate-100'}`}><Icon size={15}/>{label}</button>)}</div>
        <div className="flex items-center gap-2"><button onClick={()=>setLang(ar?'en':'ar')} className="rounded-lg px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100"><Languages size={16}/></button>{session?<button onClick={signOut} className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600"><LogOut size={15}/><span className="hidden sm:inline">{t.signOut}</span></button>:<Button onClick={()=>{setAuthMode('login');setView('auth')}}>{t.signIn}</Button>}</div>
      </div>
      <div className="flex gap-1 overflow-x-auto border-t border-slate-100 px-3 py-2 lg:hidden">{navItems.map(([id,Icon,label])=><button key={id} onClick={()=>setView(id)} className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold ${view===id?'bg-blue-50 text-blue-700':'text-slate-500'}`}><Icon size={14}/>{label}</button>)}</div>
    </header>
    {!isSupabaseConfigured && <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs font-semibold text-amber-900">{t.missingConfig} · {t.previewNotice}</div>}
    {notice && <div className="mx-auto mt-4 flex max-w-7xl items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"><span>{notice}</span><button onClick={()=>setNotice('')}><X size={16}/></button></div>}
    {error && <div className="mx-auto mt-4 max-w-7xl rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
    {renderContent()}
    <footer className="mt-16 border-t border-slate-200 bg-white px-4 py-7 text-center text-xs text-slate-400">{t.footer} · © 2027 OPPORTUNITY OS</footer>
  </div>
}
