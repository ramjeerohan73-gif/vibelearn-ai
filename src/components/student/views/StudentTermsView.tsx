import { ArrowLeft } from '../../ui/icons'
import { TERMS_SECTIONS } from '../../../data/student/termsContent'
import { returnToHomepage } from './homepageTheme'

export function StudentTermsView() {
  return (
    <div className="space-y-6 p-4 sm:p-6">
      <button
        type="button"
        onClick={returnToHomepage}
        className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </button>
      <header>
        <h1 className="text-2xl font-bold text-slate-900">Terms & Conditions</h1>
        <p className="mt-1 text-slate-600">User data safety & AI usage policies</p>
      </header>
      <article className="glass space-y-6 p-6 sm:p-8 rounded-2xl">
        {TERMS_SECTIONS.map((section) => (
          <section key={section.title}>
            <h2 className="text-base font-bold text-slate-800">{section.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{section.body}</p>
          </section>
        ))}
      </article>
    </div>
  )
}
