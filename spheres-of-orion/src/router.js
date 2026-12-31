export function routeHref(node, current = location.href) {
  const url = new URL(current)
  url.hash = ''
  if (node.id == null) url.searchParams.delete('document')
  else url.searchParams.set('document', node.id)
  return url.href
}

export function selectedId(search) {
  const ids = new URLSearchParams(search).getAll('document')
  if (!ids.length) return null
  // An empty or ambiguous selection must not silently open the directory.
  return ids.length === 1 ? ids[0] : ''
}

export function connectRouter(render) {
  let current = selectedId(location.search)
  window.addEventListener('popstate', () => {
    const next = selectedId(location.search)
    if (next === current) return
    current = next
    render(current)
  })
  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-route]')
    if (!link || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    const next = selectedId(link.search)
    if (next !== current) history.pushState(null, '', link.href)
    current = next
    render(current)
  })
  render(current, false)
}
