import { motion } from 'framer-motion'
import {
  BookOpen,
  Check,
  FileText,
  LayoutGrid,
  Lock,
  Shield,
  Sparkles,
  TrendingUp,
  Upload,
  User,
  Wand2,
} from '../ui/icons'
import { FeatureShell, GlassPanel } from './FeatureShell'

const smartFeatures = [
  ['AI Skill Detection', Sparkles],
  ['Secure Cloud Backup', Shield],
  ['Smart Resume Builder', Wand2],
  ['Achievement Analyzer', TrendingUp],
  ['Career Progress Tracking', LayoutGrid],
  ['AI Recommendations', BookOpen],
] as const

export function StudentLockerPage() {
  return (
    <FeatureShell
      eyebrow="Encrypted student identity"
      title="AI Student Locker"
      subtitle="Secure your achievements, certificates, and career profile with AI."
    >
      <div className="grid gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">
        <GlassPanel className="hidden h-fit p-3 lg:block">
          {['Dashboard', 'Locker', 'Certificates', 'Resume Builder', 'AI Analysis', 'Settings', 'Logout'].map((item, index) => (
            <button
              key={item}
              type="button"
              className={`mb-2 flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left text-sm font-bold transition ${
                index === 1
                  ? 'bg-gradient-to-r from-cyan-400 to-violet-500 text-white shadow-[0_0_28px_rgba(34,211,238,0.24)]'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-white/10">
                {index + 1}
              </span>
              {item}
            </button>
          ))}
        </GlassPanel>

        <div className="grid gap-5">
          <GlassPanel className="overflow-hidden p-6 sm:p-8">
            <div className="grid gap-7 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
              <div>
                <motion.div
                  animate={{ rotate: [0, 1.5, -1.5, 0], y: [0, -6, 0] }}
                  transition={{ duration: 5, repeat: Infinity }}
                  className="mb-5 inline-flex rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-sm font-bold text-cyan-100"
                >
                  AI vault synced with 24 certificates
                </motion.div>
                <h2 className="max-w-3xl text-4xl font-black tracking-tight sm:text-6xl">
                  Your academic identity, protected and ready for opportunity.
                </h2>
                <div className="mt-6 flex flex-wrap gap-3">
                  {['Build Locker', 'Generate CV', 'Upload Certificate'].map((item) => (
                    <button
                      key={item}
                      type="button"
                      className="rounded-2xl bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 px-5 py-3 text-sm font-black text-white shadow-[0_0_34px_rgba(59,130,246,0.35)] transition hover:-translate-y-0.5"
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
              <div className="relative mx-auto grid aspect-square w-full max-w-sm place-items-center">
                <motion.div
                  className="absolute inset-6 rounded-full border border-cyan-300/20"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
                />
                <div className="grid h-52 w-52 place-items-center rounded-[2rem] border border-cyan-300/30 bg-slate-950/70 shadow-[0_0_90px_rgba(34,211,238,0.22)]">
                  <Lock className="h-20 w-20 text-cyan-200" />
                  <p className="mt-2 text-sm font-black uppercase tracking-[0.25em] text-cyan-100">Locked</p>
                </div>
              </div>
            </div>
            <div className="mt-7 grid gap-3 sm:grid-cols-4">
              {[
                ['98%', 'Profile strength'],
                ['24', 'Certificates'],
                ['12.8 GB', 'Vault used'],
                ['AES-256', 'Encryption'],
              ].map(([value, label]) => (
                <div key={label} className="rounded-2xl border border-white/10 bg-white/[0.06] p-4">
                  <p className="text-2xl font-black text-white">{value}</p>
                  <p className="text-xs font-bold uppercase tracking-widest text-slate-400">{label}</p>
                </div>
              ))}
            </div>
          </GlassPanel>

          <div className="grid gap-5 xl:grid-cols-2">
            <GlassPanel className="p-6">
              <div className="mb-5 flex items-center gap-3">
                <User className="h-6 w-6 text-cyan-200" />
                <h2 className="text-2xl font-black">Give Your Information</h2>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {['Full name', 'Skills', 'Education', 'Experience', 'Social links', 'About section'].map((item) => (
                  <label key={item} className="grid gap-2 text-xs font-bold uppercase tracking-widest text-slate-400">
                    {item}
                    <input
                      className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm normal-case tracking-normal text-white outline-none transition focus:border-cyan-300/60"
                      placeholder={`Add ${item.toLowerCase()}`}
                    />
                  </label>
                ))}
              </div>
              <div className="mt-6">
                <div className="mb-2 flex justify-between text-sm font-bold">
                  <span>Completion</span>
                  <span className="text-cyan-200">82%</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-violet-400"
                    initial={{ width: 0 }}
                    animate={{ width: '82%' }}
                    transition={{ duration: 1.2 }}
                  />
                </div>
              </div>
            </GlassPanel>

            <GlassPanel className="p-6">
              <div className="mb-5 flex items-center gap-3">
                <Shield className="h-6 w-6 text-violet-200" />
                <h2 className="text-2xl font-black">Fix Your Locker</h2>
              </div>
              <div className="grid place-items-center rounded-3xl border border-dashed border-cyan-300/35 bg-cyan-300/[0.06] p-8 text-center">
                <Upload className="h-12 w-12 text-cyan-200" />
                <p className="mt-3 text-lg font-black">Drag and drop PDFs, images, or certificates</p>
                <p className="mt-1 text-sm text-slate-400">Password protected vault with animated lock verification.</p>
              </div>
              <div className="mt-5 grid gap-3">
                {['Matric Certificate.pdf', 'Science Fair Winner.png', 'Internship Letter.pdf'].map((item) => (
                  <div key={item} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.06] p-3">
                    <span className="flex items-center gap-2 text-sm font-semibold"><FileText className="h-4 w-4 text-cyan-200" />{item}</span>
                    <Check className="h-5 w-5 text-emerald-300" />
                  </div>
                ))}
              </div>
            </GlassPanel>
          </div>

          <GlassPanel className="p-6">
            <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.25em] text-violet-200">AI CV Generator</p>
                <h2 className="mt-2 text-3xl font-black">AI analyzes certificates and builds an ATS resume.</h2>
                <button type="button" className="mt-5 rounded-2xl bg-gradient-to-r from-violet-500 to-cyan-400 px-5 py-3 text-sm font-black text-white shadow-[0_0_32px_rgba(168,85,247,0.32)]">
                  Generate Professional CV
                </button>
              </div>
              <div className="rounded-3xl border border-white/10 bg-slate-950/65 p-5">
                <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
                  <strong>Resume Preview</strong>
                  <button type="button" className="rounded-xl bg-white px-3 py-2 text-xs font-black text-slate-950">Download PDF</button>
                </div>
                {['Profile summary optimized', 'Skills ranked by evidence', 'Certificates mapped to roles', 'ATS keywords inserted'].map((item) => (
                  <p key={item} className="mb-2 rounded-xl bg-white/[0.06] px-3 py-2 text-sm text-slate-300">{item}</p>
                ))}
              </div>
            </div>
          </GlassPanel>

          <div className="grid gap-5 lg:grid-cols-2">
            <GlassPanel className="p-6">
              <h2 className="mb-4 text-2xl font-black">Smart Features</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {smartFeatures.map(([label, Icon]) => (
                  <div key={label} className="rounded-2xl border border-white/10 bg-white/[0.055] p-4 transition hover:-translate-y-1 hover:border-cyan-300/40">
                    <Icon className="mb-3 h-6 w-6 text-cyan-200" />
                    <p className="font-bold">{label}</p>
                  </div>
                ))}
              </div>
            </GlassPanel>
            <GlassPanel className="p-6">
              <h2 className="mb-4 text-2xl font-black">Security Features</h2>
              {['End-to-end encryption', 'Secure cloud storage', 'Password protection', 'Data safety indicators'].map((item) => (
                <div key={item} className="mb-3 flex items-center justify-between rounded-2xl border border-emerald-300/15 bg-emerald-300/[0.06] p-4">
                  <span className="font-semibold text-slate-100">{item}</span>
                  <span className="rounded-full bg-emerald-300/15 px-3 py-1 text-xs font-black text-emerald-200">Active</span>
                </div>
              ))}
            </GlassPanel>
          </div>
        </div>
      </div>
    </FeatureShell>
  )
}
