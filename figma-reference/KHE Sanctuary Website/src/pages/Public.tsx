import { match } from '@/lib/router'
import { About, Community, Memories } from './public/Story'
import { Contact, EventDetail, Events, FindHome, Legal, NoticeDetail, Notices } from './public/Board'

export default function PublicPages({ path }: { path: string }) {
  if (path === '/about') return <About />
  if (path === '/community') return <Community />
  if (path === '/memories') return <Memories />
  if (path === '/notices') return <Notices />
  if (path === '/events') return <Events />
  if (path === '/find-a-home') return <FindHome />
  if (path === '/contact') return <Contact />
  if (['/privacy', '/terms', '/accessibility'].includes(path)) return <Legal kind={path.slice(1)} />
  const n = match('/notices/:id', path)
  if (n) return <NoticeDetail id={n.id} />
  const e = match('/events/:id', path)
  if (e) return <EventDetail id={e.id} />
  return null
}
