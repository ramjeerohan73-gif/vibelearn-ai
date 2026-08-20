import { Navbar } from './navbar'
import { Hero } from './hero'
import { ThemeToggle } from './theme-toggle'

export function NewHomepage() {
  return (
    <main className="aurora-bg relative min-h-screen overflow-hidden bg-background">
      <Navbar />
      <Hero />
      <ThemeToggle />
    </main>
  )
}
