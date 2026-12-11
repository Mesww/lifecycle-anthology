import { Contact } from './components/Contact'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { ProgressBar } from './components/ProgressBar'
import { Projects } from './components/Projects'
import { Skills } from './components/Skills'
import { useReveal } from './hooks/useReveal'
import { site } from './data/site'

export default function App(): React.JSX.Element {
  useReveal()

  return (
    <>
      <a className="skip-link" href="#main-content">{site.labels.skip}</a>
      <div className="page-shell mx-auto w-full max-w-[62rem] px-5 sm:px-8" id="top">
        <Header />
        <main id="main-content" tabIndex={-1}>
          <Hero />
          <Projects />
          <Skills />
          <Contact />
        </main>
        <Footer />
      </div>
      <ProgressBar />
    </>
  )
}
