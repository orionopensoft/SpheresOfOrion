import { routeHref } from './router.js'

export function element(tag, classes, label) {
  const item = document.createElement(tag)
  item.className = classes
  if (label !== undefined) item.textContent = label
  return item
}

function link(node, classes, label = node.title) {
  const anchor = element('a', classes, label)
  anchor.href = routeHref(node)
  anchor.dataset.route = ''
  return anchor
}

export function button(classes, label, action) {
  const control = element('button', 'btn ' + classes, label)
  control.type = 'button'
  control.addEventListener('click', action)
  return control
}

const paths = {
  folder: 'M2 6a2 2 0 0 1 2-2h5l3 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2ZM2 10h20',
  page: 'M5 3h9l5 5v13H5ZM14 3v6h5M9 13h6M9 17h5',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  right: 'm9 6 6 6-6 6',
  down: 'm6 9 6 6 6-6',
}

function icon(name, size = 18) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('width', size)
  svg.setAttribute('height', size)
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('class', 'flex-shrink-0')
  svg.setAttribute('aria-hidden', 'true')
  const path = document.createElementNS(svg.namespaceURI, 'path')
  path.setAttribute('d', paths[name])
  path.setAttribute('stroke', 'currentColor')
  path.setAttribute('fill', 'none')
  path.setAttribute('stroke-width', '1.7')
  path.setAttribute('stroke-linejoin', 'round')
  svg.append(path)
  return svg
}

export function buildTree(container, root) {
  const controls = new Map()
  function branch(node) {
    const li = element('li', 'my-1')
    const row = element('div', 'd-flex align-items-center')
    const open = link(node, 'd-flex gap-2 flex-grow-1 align-items-center text-break text-decoration-none rounded px-2 py-2')
    open.prepend(icon(node === root ? 'book' : node.document ? 'page' : 'folder'))
    if (node.document?.status === 'empty') {
      open.append(element('span', 'badge text-bg-secondary ms-auto', 'Empty'))
    }
    row.append(open)
    li.append(row)
    const entry = { open }
    controls.set(node, entry)
    if (node !== root && node.folder?.children.length) {
      const list = element('ul', 'list-unstyled border-start ms-2 ps-2')
      list.id = 'branch-' + controls.size
      const toggle = button('btn-sm btn-outline-light border-0 p-2', '', () => entry.expand(list.hidden))
      toggle.setAttribute('aria-controls', list.id)
      entry.expand = expanded => {
        list.hidden = !expanded
        toggle.setAttribute('aria-expanded', String(expanded))
        toggle.setAttribute('aria-label', (expanded ? 'Collapse ' : 'Expand ') + node.title)
        toggle.replaceChildren(icon(expanded ? 'down' : 'right'))
      }
      entry.expand(false)
      row.append(toggle)
      for (const child of node.folder.children) list.append(branch(child))
      li.append(list)
    }
    return li
  }

  const list = element('ul', 'list-unstyled')
  list.append(branch(root))
  for (const child of root.folder.children) list.append(branch(child))
  container.replaceChildren(list)
  return chain => {
    for (const [node, entry] of controls) {
      const active = node === chain.at(-1)
      entry.open.classList.toggle('text-bg-primary', active)
      entry.open.classList.toggle('text-body', !active)
      if (active) entry.open.setAttribute('aria-current', 'page')
      else entry.open.removeAttribute('aria-current')
      if (chain.includes(node)) entry.expand?.(true)
    }
  }
}

export function breadcrumbs(container, chain) {
  container.replaceChildren()
  for (const [index, node] of chain.entries()) {
    const item = element('li', 'breadcrumb-item text-break')
    if (index === chain.length - 1) {
      item.classList.add('active')
      item.setAttribute('aria-current', 'page')
      item.textContent = node.title
    } else {
      item.append(link(node, 'text-break'))
    }
    container.append(item)
  }
}

function countDocuments(node) {
  return Number(Boolean(node.document)) +
    (node.folder?.children ?? []).reduce((sum, child) => sum + countDocuments(child), 0)
}

export function directory(node) {
  const children = node.folder.children
  if (!children.length) return element('p', 'alert alert-secondary', 'This folder is empty.')
  const panel = element('section', 'mt-3')
  const total = children.reduce((sum, child) => sum + countDocuments(child), 0)
  const summary = node.document ? 'In this folder' : total + (total === 1 ? ' document' : ' documents')
  panel.append(element(node.document ? 'h2' : 'p', node.document ? 'h4' : 'text-body-secondary mb-4', summary))
  const list = element('div', 'list-group')
  for (const child of children) {
    const row = link(child, 'list-group-item list-group-item-action d-flex align-items-center gap-3 p-3', '')
    const symbol = element('span', 'text-primary-emphasis bg-primary-subtle p-2 rounded d-flex')
    symbol.append(icon(child.folder ? 'folder' : 'page', 24))
    row.append(symbol, element('span', 'text-start text-break fw-medium me-auto', child.title))
    if (child.folder) {
      const count = countDocuments(child)
      const badge = element('span', 'badge bg-body-tertiary text-body border rounded-pill', count)
      badge.append(element('span', 'visually-hidden', ' documents'))
      row.append(badge)
    }
    if (child.document?.status === 'empty') row.append(element('span', 'badge text-bg-secondary', 'Empty'))
    row.append(icon('right'))
    list.append(row)
  }
  panel.append(list)
  return panel
}
