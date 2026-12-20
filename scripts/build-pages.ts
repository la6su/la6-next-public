import { studyOrder, type Study } from '../src/labPage.ts'
import { caseOrder, type CaseId } from '../src/cases.ts'
import { languages, localizedPath, origin } from '../src/site.ts'
import { notes } from '../src/blogPage.ts'

type Page = {
  path: string
  component: string
  id?: CaseId
  study?: keyof typeof notes | Study
}

export function buildPages() {
  const pages: Page[] = [
    { path: '/', component: 'HomePage' },
    { path: '/services', component: 'ServicesPage' },
    { path: '/works', component: 'WorksPage' },
    ...caseOrder.map((id) => ({ path: `/works/${id}`, component: 'CasePage', id })),
    { path: '/manifesto', component: 'ManifestoPage' },
    { path: '/lab', component: 'LabPage' },
    ...studyOrder.map((study) => ({ path: `/lab/${study}`, component: 'LabStudy', study })),
    { path: '/blog', component: 'BlogPage' },
    { path: notes.portal.path, component: 'PostArticle', study: 'portal' },
    { path: notes.idle.path, component: 'PostArticle', study: 'idle' },
    { path: '/contact', component: 'ContactPage' },
  ]
  return languages.flatMap((lang) =>
    pages.map(({ path, component, ...props }) => {
      const route = localizedPath(path, lang)
      const filename = (route.endsWith('/') ? route + 'index' : route).slice(1)
      return {
        name: route === '/' ? 'home' : filename,
        out: filename + '.html',
        path,
        route,
        module: `/src/components/${component}.vue`,
        props: { lang, ...props },
      }
    }),
  )
}

export function buildSitemap(pages: ReturnType<typeof buildPages>) {
  const url = (route: string) => new URL(route, origin).href.replaceAll('&', '&amp;')
  const entries = pages.map(({ route, path }) => {
    const links = languages.map(
      (lang) =>
        `    <xhtml:link rel="alternate" hreflang="${lang}" href="${url(localizedPath(path, lang))}" />`,
    )
    return ['  <url>', `    <loc>${url(route)}</loc>`, ...links, '  </url>'].join('\n')
  })
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>
`
}
