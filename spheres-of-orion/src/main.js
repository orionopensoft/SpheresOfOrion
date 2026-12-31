import 'bootstrap/dist/css/bootstrap.min.css'
import Offcanvas from 'bootstrap/js/dist/offcanvas'
import { ContentError, loadContent } from './content.js'
import { connectRouter, routeHref } from './router.js'
import { breadcrumbs, buildTree, button, directory, element } from './navigation.js'

const sidebar = document.querySelector('#sidebar')
const tree = document.querySelector('#tree')
const heading = document.querySelector('#reader')
const content = document.querySelector('#content')
const crumbs = document.querySelector('#crumbs')
const root = { title: 'Lore directory' }
let currentRequest
let highlight
let library

function loading() {
  const status = element('div', 'd-flex gap-2 align-items-center py-3', 'Loading...')
  status.setAttribute('role', 'status')
  status.prepend(element('span', 'spinner-border spinner-border-sm text-primary'))
  return status
}

function failure(error, retry) {
  const message = error instanceof ContentError ? error.message : 'Unable to load content. Check your connection.'
  const alert = element('div', 'alert alert-danger', message)
  alert.setAttribute('role', 'alert')
  alert.append(button('btn-outline-danger btn-sm ms-2', 'Try again', retry))
  return alert
}

function article(html) {
  // Validate the build-time sanitizer's output before activating any DOM nodes.
  const template = document.createElement('template')
  template.innerHTML = html
  for (const tag of template.content.querySelectorAll('*')) {
    if (!tag.matches('p,br,hr,strong,em,s,blockquote,pre,code,a,h1,h2,h3,h4,h5,h6,ul,ol,li,table,thead,tbody,tr,th,td')) {
      throw new ContentError('Unsupported document markup.')
    }
    for (const attribute of [...tag.attributes]) {
      if (tag.matches('a') && attribute.name === 'title') continue
      if (tag.matches('a') && attribute.name === 'href' && /^https?:\/\//i.test(attribute.value)) continue
      if (tag.matches('ol') && attribute.name === 'start') continue
      throw new ContentError('Unsupported document attribute.')
    }
  }
  for (const table of template.content.querySelectorAll('table')) {
    const wrapper = element('div', 'table-responsive')
    wrapper.tabIndex = 0
    table.className = 'table table-striped'
    table.replaceWith(wrapper)
    wrapper.append(table)
  }
  const body = element('article', 'text-break')
  body.append(template.content)
  return body
}

function begin() {
  currentRequest?.abort()
  currentRequest = new AbortController()
  return currentRequest.signal
}

async function select(id, focus = true) {
  const signal = begin()
  const path = id === null ? [] : library.getBreadcrumbs(id)
  const chain = path ? [root, ...path] : [root, { title: 'Page not found' }]
  const node = chain.at(-1)
  highlight(chain)
  breadcrumbs(crumbs, chain)
  crumbs.hidden = chain.length === 1
  heading.textContent = node.title
  document.title = node.title + ' | Spheres of Orion'
  content.replaceChildren()
  if (focus) {
    if (sidebar.classList.contains('show')) {
      sidebar.addEventListener('hidden.bs.offcanvas', () => heading.focus(), { once: true })
      Offcanvas.getInstance(sidebar).hide()
    } else {
      heading.focus()
    }
    window.scrollTo(0, 0)
  }
  if (!path) {
    const message = element('p', 'alert alert-warning', 'This link does not match a document or folder. ')
    const home = element('a', 'alert-link', 'Browse the lore directory')
    home.href = routeHref(root)
    home.dataset.route = ''
    message.append(home)
    content.append(message)
  } else if (node.document?.status === 'empty') {
    content.append(element('p', 'alert alert-secondary', 'This document is empty.'))
  } else if (node.document) {
    content.append(loading())
    try {
      const html = await library.getDocument(id, signal)
      if (signal.aborted) return
      content.replaceChildren(article(html))
    } catch (error) {
      if (signal.aborted) return
      content.replaceChildren(failure(error, () => select(id)))
    }
  }
  if (node.folder) content.append(directory(node))
}

async function start() {
  const signal = begin()
  content.replaceChildren(loading())
  try {
    library = await loadContent(signal)
    if (signal.aborted) return
    root.folder = { children: library.getNavigation() }
    highlight = buildTree(tree, root)
    document.querySelector('#home').href = routeHref(root)
    connectRouter(select)
  } catch (error) {
    if (!signal.aborted) content.replaceChildren(failure(error, start))
  }
}

start()
