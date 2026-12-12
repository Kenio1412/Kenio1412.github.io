const root = document.documentElement
const themeButton = document.querySelector('#theme')

function updateThemeLabel() {
  const light = root.dataset.theme === 'light'
  themeButton.setAttribute('aria-label', light ? '切换到深色模式' : '切换到浅色模式')
}

themeButton.hidden = false
updateThemeLabel()
themeButton.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light'
  updateThemeLabel()
  try {
    localStorage.setItem('kenio-theme', root.dataset.theme)
  } catch {}
})

async function enableSearch(input) {
  const search = input.closest('search')
  const status = search.querySelector('[role=status]')
  const entries = Array.from(document.querySelectorAll('.entries li'))
  if (!entries.length) return

  const response = await fetch('/index.json')
  if (!response.ok) throw new Error('Search index unavailable')
  const posts = await response.json()
  const index = new Map(posts.map(post => [
    post.path,
    [post.title, post.body, post.tags, post.categories].join(' ').toLowerCase()
  ]))

  function filterPosts() {
    const query = input.value.trim().toLowerCase()
    let count = 0
    for (const entry of entries) {
      const path = entry.querySelector('a').getAttribute('href')
      entry.hidden = !index.get(path)?.includes(query) && query !== ''
      if (!entry.hidden) count++
    }
    status.textContent = query ? (count ? '找到 ' + count + ' 篇文章' : '没有找到相关文章') : ''
  }

  search.hidden = false
  input.addEventListener('input', filterPosts)
  filterPosts()
}

const input = document.querySelector('#search')
if (input) enableSearch(input).catch(error => console.warn(error))
