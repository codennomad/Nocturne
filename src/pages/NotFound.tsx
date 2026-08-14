import { Link } from 'react-router-dom'
import Doodle from '../components/Doodle'

export default function NotFound() {
  return (
    <section className="flex min-h-screen flex-col items-center justify-center px-5 text-center">
      <Doodle name="skull" size={90} className="text-blood/60 drift" />
      <h1 className="t-stamp mt-8 text-7xl text-ink md:text-9xl">TORN OUT</h1>
      <p className="t-hand mt-4 text-3xl text-ink-faint">this page was ripped from the book.</p>
      <Link to="/" className="btn-ink mt-10">
        back to the cover
      </Link>
    </section>
  )
}
