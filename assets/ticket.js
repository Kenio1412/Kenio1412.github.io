import { engine, icon, rect, sky } from './pixels'

export const prizes = ['午夜列车模型', '星光漂流瓶', '猫爪徽章', '雨夜音乐盒']
const symbols = ['acorn', 'bottle', 'paw', 'box']
const saveKey = 'kenio-dream-v1'
const encoder = new TextEncoder()
const decoder = new TextDecoder()
const fields = ['first', 'visits', 'clues', 'key', 'boarded', 'stops', 'prizes', 'returned']

function crc(bytes) {
  let n = 0xffffffff
  for (const byte of bytes) {
    n ^= byte
    for (let bit = 0; bit < 8; bit++) n = (n >>> 1) ^ (n & 1 ? 0xedb88320 : 0)
  }
  return (n ^ 0xffffffff) >>> 0
}

function encode(state) {
  const data = fields.map(name => state[name].toString(36)).join('-')
  return ('KENIO1-' + data + '-' + crc(encoder.encode(data)).toString(36)).toUpperCase()
}

function decode(code) {
  const values = code.trim().split('-')
  if (values.length !== fields.length + 2 || !values.slice(1).every(part => /^[0-9a-z]+$/i.test(part))) return
  const s = Object.fromEntries(fields.map((name, i) => [name, parseInt(values[i + 1], 36)]))
  if (encode(s) !== code.trim().toUpperCase() || !fields.every(name => Number.isSafeInteger(s[name]))) return
  if (s.first < 1 || s.first > 4102444800000 || s.visits < 1 || s.visits > 1e9 ||
      s.clues > 31 || s.key > 1 || s.boarded > 1 || s.returned > 1 || s.stops > 3 || s.prizes > 15 ||
      (s.key && s.clues !== 31) || (s.boarded && !s.key) || (s.stops && !s.boarded) ||
      (s.prizes && !(s.prizes & 1)) || (s.stops === 3) !== Boolean(s.prizes) ||
      (s.returned && !s.prizes)) return
  return s
}

// Insert a standard PNG text chunk just before IEND. The printed code also
// survives screenshots and image optimizers which strip metadata.
async function pngTicket(canvas, code) {
  const png = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
  const payload = encoder.encode('tEXtKenio\0' + code)
  const chunk = new Uint8Array(payload.length + 8)
  const view = new DataView(chunk.buffer)
  view.setUint32(0, payload.length - 4)
  chunk.set(payload, 4)
  view.setUint32(chunk.length - 4, crc(payload))
  return new Blob([png.slice(0, -12), chunk, png.slice(-12)], { type: 'image/png' })
}

async function extractCode(file) {
  if (file.size > 4000000 || file.size < 32) return ''
  const bytes = new Uint8Array(await file.arrayBuffer())
  const view = new DataView(bytes.buffer)
  if (view.getUint32(0) !== 0x89504e47 || view.getUint32(4) !== 0x0d0a1a0a) return ''
  for (let i = 8; i + 12 <= bytes.length;) {
    const length = view.getUint32(i)
    const end = i + 8 + length
    if (end + 4 > bytes.length) break
    if (length < 150 && decoder.decode(bytes.subarray(i + 4, i + 14)) === 'tEXtKenio\0') {
      if (crc(bytes.subarray(i + 4, end)) !== view.getUint32(end)) break
      return decoder.decode(bytes.subarray(i + 14, end))
    }
    i = end + 4
  }
  return ''
}

function paintTicket(canvas, state, firstReturn) {
  const ctx = canvas.getContext('2d')
  ctx.save()
  ctx.scale(2, 2)
  sky(ctx, 1, 0, 0, 310)
  rect(ctx, 0, 170, 480, 38, '#ffdc98')
  rect(ctx, 360, 0, 120, 170, '#ffdc98')
  rect(ctx, 0, 160, 360, 3, '#ffc469')
  engine(ctx, 155, 160, 0, ['fox', 'rabbit', 'owl'])
  for (let i = 0; i < 4; i++) {
    const x = 375 + i % 2 * 48, y = 48 + Math.floor(i / 2) * 46
    rect(ctx, x, y, 40, 38, '#c57c49')
    rect(ctx, x + 2, y + 2, 36, 34, '#ffebbb')
    ctx.globalAlpha = state.prizes & (1 << i) ? 1 : .17
    icon(ctx, symbols[i], x + 7, y + 6, i === 3 ? 2 : 3)
    ctx.globalAlpha = 1
  }
  for (let y = 1; y < 208; y += 8) rect(ctx, 358, y, 2, 4, '#a15c48')
  ctx.shadowColor = '#201533'
  ctx.shadowBlur = 4
  ctx.fillStyle = '#ffeabc'
  ctx.font = 'bold 23px serif'
  ctx.fillText('阁楼入梦之后', 21, 38)
  ctx.font = '14px monospace'
  ctx.fillText('KENIO  /  NIGHT EXPRESS', 23, 61)
  ctx.font = '13px serif'
  ctx.fillText('初访  ' + new Date(state.first).toLocaleDateString('zh-CN') + '    ·    第 ' + state.visits + ' 次到访', 23, 92)
  if (firstReturn) {
    ctx.font = 'italic 18px Georgia, serif'
    ctx.fillText("c'est la vie", 233, 149)
  }
  ctx.shadowBlur = 0
  ctx.fillStyle = '#69321d'
  ctx.font = 'bold 14px serif'
  ctx.fillText('纪 念 车 票', 382, 30)
  ctx.font = '12px serif'
  ctx.fillText('橡果站  ⇄  阁楼', 377, 155)
  ctx.font = 'bold 12px monospace'
  ctx.fillText(encode(state), 15, 193, 334)
  ctx.fillText('KNR  •  06', 382, 193)
  ctx.restore()
}

function merge(state, incoming) {
  state.first = Math.min(state.first, incoming.first)
  for (const key of ['visits', 'key', 'boarded', 'stops', 'returned']) state[key] = Math.max(state[key], incoming[key])
  state.clues |= incoming.clues
  state.prizes |= incoming.prizes
}

export function createAlbum(onChange) {
  const state = { first: Date.now(), visits: 1, clues: 0, key: 0, boarded: 0, stops: 0, prizes: 0, returned: 0 }
  const dialog = document.querySelector('#chest')
  const canvas = dialog.querySelector('#ticket')
  const message = dialog.querySelector('#transfer')
  const code = dialog.querySelector('#save-code')
  const file = dialog.querySelector('#ticket-file')
  const box = document.querySelector('.keepsakes')
  const gifts = document.querySelector('#trinkets').getContext('2d')
  icon(box.querySelector('canvas').getContext('2d'), 'chest', 0, 0, 3)
  box.hidden = false
  function stored() {
    try { return decode(localStorage.getItem(saveKey) || '') } catch { return null }
  }
  const prior = stored()
  if (prior) {
    merge(state, prior)
    state.visits++
  } else {
    try {
      const last = Number(localStorage.getItem('kenio-last-visit'))
      if (last > 0 && last < state.first) {
        state.first = last
        state.visits = 2
      }
    } catch {}
  }
  function decorate() {
    gifts.clearRect(0, 0, 1983, 793)
    if (state.prizes & 1) {
      gifts.save()
      gifts.scale(2, 2)
      engine(gifts, 378, 157, 0)
      gifts.restore()
    }
    if (state.prizes & 2) {
      icon(gifts, 'bottle', 1071, 605, 5)
      icon(gifts, 'star', 995, 557, 1)
      icon(gifts, 'star', 1021, 560, 1)
    }
    if (state.prizes & 4) icon(gifts, 'paw', 1494, 589, 4)
    if (state.prizes & 8) icon(gifts, 'box', 799, 448, 5)
    dialog.querySelector('#melody').hidden = !(state.prizes & 8)
    document.querySelector('.room').classList.toggle('railway', Boolean(state.prizes & 1))
  }
  function save() {
    const newest = stored()
    if (newest) merge(state, newest)
    try { localStorage.setItem(saveKey, encode(state)) }
    catch { dialog.querySelector('#storage-warning').hidden = false }
    decorate()
  }
  function refresh(firstReturn = false) {
    paintTicket(canvas, state, firstReturn)
    code.value = encode(state)
    const names = prizes.filter((_, index) => state.prizes & (1 << index))
    const stamps = state.clues.toString(2).split('1').length - 1
    dialog.querySelector('#collection').textContent = '印记 ' + stamps + '/5　' +
      (names.length ? names.join(' · ') : '盒底有一行小字：试着在日记描写的时刻，读一读那一页。')
  }
  function open() {
    const firstReturn = state.prizes && !state.returned
    if (firstReturn) {
      state.returned = 1
      save()
    }
    refresh(firstReturn)
    message.textContent = firstReturn ? '欢迎回来。把这张首程车票带走吧。' : ''
    dialog.showModal()
  }
  function restore(value) {
    const incoming = decode(value)
    if (!incoming) {
      message.textContent = '没能认出这张票。请使用原始 PNG，或输入票底的完整存档码。'
      return
    }
    merge(state, incoming)
    save()
    refresh()
    onChange()
    message.textContent = '已合并印记、旅程和纪念品。'
  }
  save()
  window.addEventListener('storage', event => {
    if (event.key !== saveKey || !event.newValue) return
    const incoming = decode(event.newValue)
    if (!incoming) return
    merge(state, incoming)
    decorate()
    onChange()
    if (dialog.open) refresh()
  })
  box.onclick = open
  dialog.querySelector('.shut').onclick = () => dialog.close()
  dialog.querySelector('#download').onclick = async () => {
    const link = document.createElement('a')
    link.download = 'Kenio-Night-Express.png'
    link.href = URL.createObjectURL(await pngTicket(canvas, encode(state)))
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 30000)
  }
  dialog.querySelector('#upload').onclick = () => file.click()
  file.onchange = async () => {
    if (!file.files.length) return
    try { restore(await extractCode(file.files[0])) } catch { message.textContent = '车票读取失败，请尝试输入存档码。' }
    file.value = ''
  }
  dialog.querySelector('#copy-code').onclick = async () => {
    code.value = encode(state)
    code.select()
    try {
      await navigator.clipboard.writeText(code.value)
      message.textContent = '存档码已复制。'
    } catch { message.textContent = '已选中存档码，请手动复制。' }
  }
  dialog.querySelector('#load-code').onclick = () => restore(code.value)
  return { state, save, open }
}
