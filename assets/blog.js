import { setupScene } from './scenes'

async function enableSearch(input) {
  const search = input.closest('search')
  const status = document.querySelector('.results')
  const empty = document.querySelector('#nohit')
  const entries = [...document.querySelectorAll('.entries li')].map(item => ({
    item,
    href: item.querySelector('a').getAttribute('href'),
    text: item.textContent.toLowerCase()
  }))

  function filterPosts() {
    const query = input.value.trim().toLowerCase()
    let count = 0
    for (const entry of entries) {
      entry.item.hidden = !entry.text.includes(query)
      if (!entry.item.hidden) count++
    }
    empty.hidden = count > 0
    status.textContent = query && count ? '找到 ' + count + ' 篇文章' : ''
  }

  // Keep the same input and query when the phone rotates.
  const small = matchMedia('(max-width: 760px)')
  const toggle = document.querySelector('.small-search')
  const views = document.querySelector('.display-mode')
  const modeButtons = views.querySelectorAll('button')
  let compact = false

  function display() {
    document.querySelector('#posts').classList.toggle('compact', compact && !small.matches)
    for (const button of modeButtons) {
      button.setAttribute('aria-pressed', (button.dataset.mode === 'list') === compact)
    }
  }

  function placeSearch() {
    if (small.matches) document.querySelector('.shelf-bar').after(search)
    else document.querySelector('.heading').append(search)
    search.hidden = small.matches && !input.value
    toggle.setAttribute('aria-expanded', !search.hidden)
    display()
  }

  function openSearch() {
    search.hidden = false
    toggle.setAttribute('aria-expanded', true)
    input.focus()
  }

  function clearSearch() {
    input.value = ''
    filterPosts()
    input.focus()
  }

  for (const button of modeButtons) {
    button.onclick = () => {
      compact = button.dataset.mode === 'list'
      display()
    }
  }
  toggle.hidden = views.hidden = false
  toggle.onclick = () => {
    if (search.hidden) return openSearch()
    input.value = ''
    filterPosts()
    search.hidden = true
    toggle.setAttribute('aria-expanded', false)
    toggle.focus()
  }
  small.addEventListener('change', placeSearch)
  placeSearch()
  search.querySelector('button').onclick = clearSearch
  empty.querySelector('button').onclick = clearSearch
  input.addEventListener('input', filterPosts)
  document.addEventListener('keydown', event => {
    if (event.isComposing || event.metaKey || event.ctrlKey || event.altKey) return
    if (event.key === '/' && event.target !== input) {
      event.preventDefault()
      openSearch()
    } else if (event.target === input && event.key === 'Escape') {
      event.preventDefault()
      if (input.value) clearSearch()
      else if (small.matches) toggle.click()
      else input.blur()
    } else if (event.target === input && event.key === 'Enter') {
      entries.find(entry => !entry.item.hidden)?.item.querySelector('a').click()
    }
  })

  // Title, description and date stay searchable if the full index is offline.
  filterPosts()
  const response = await fetch('/index.json')
  if (!response.ok) throw new Error('Search index unavailable')
  const posts = await response.json()
  const index = new Map(posts.map(post => [
    post.path, [post.title, post.body, post.tags, post.categories].join(' ').toLowerCase()
  ]))
  for (const entry of entries) entry.text += ' ' + (index.get(entry.href) || '')
  filterPosts()
}

function setupReader(reader) {
  if (document.referrer && new URL(document.referrer).href === location.origin + '/archive/') {
    const back = reader.querySelector('.return')
    back.href = '/archive/'
    back.querySelector('span').textContent = '返回归档'
  }

  const top = reader.querySelector('#up')
  const menu = reader.querySelector('aside details')
  const small = matchMedia('(max-width: 930px)')
  const narrow = matchMedia('(max-width: 1140px)')
  const chapters = []
  if (menu) {
    const resize = () => { menu.open = !small.matches }
    small.addEventListener('change', resize)
    resize()
    for (const link of menu.querySelectorAll('a')) {
      const target = document.getElementById(decodeURIComponent(link.hash.slice(1)))
      if (!target) continue
      chapters.push({ link, target })
      link.addEventListener('click', () => {
        if (small.matches) menu.open = false
      })
    }
  }

  let active
  let previousY = 0
  function progress() {
    const atEnd = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 1
    // Leave the whole line visible when reading down on a small screen.
    top.hidden = scrollY < 510 || (narrow.matches && scrollY > previousY && !atEnd)
    previousY = scrollY
    let current
    for (const { link, target } of chapters) {
      if (!atEnd && target.getBoundingClientRect().top > innerHeight * .32) break
      current = link
    }
    if (active === current) return
    active?.removeAttribute('aria-current')
    current?.setAttribute('aria-current', 'location')
    active = current
  }
  window.addEventListener('scroll', progress, { passive: true })
  window.addEventListener('resize', progress)
  progress()
}

const scene = document.querySelector('.scene')
if (scene) setupScene(scene)
const input = document.querySelector('#search')
if (input) enableSearch(input).catch(error => console.warn(error))
const reader = document.querySelector('#guide')
if (reader) setupReader(reader)
