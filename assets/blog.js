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
