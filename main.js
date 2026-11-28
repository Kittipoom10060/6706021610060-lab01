// โหลดข้อมูลอุปกรณ์จาก public/data.json
// CP3: เปิด DevTools แท็บ Network แล้วหา request ของไฟล์นี้
const response = await fetch('/data.json')
const items = await response.json()

const summaryEl = document.querySelector('#summary')
if (summaryEl) {
  summaryEl.textContent = `มีอุปกรณ์ ${items.length} รายการ`
}

const totalEl = document.querySelector('#stat-total')
const availableEl = document.querySelector('#stat-available')
const borrowedEl = document.querySelector('#stat-borrowed')

const availableCount = items.filter((item) => item.available).length
const borrowedCount = items.length - availableCount

if (totalEl) totalEl.textContent = String(items.length)
if (availableEl) availableEl.textContent = String(availableCount)
if (borrowedEl) borrowedEl.textContent = String(borrowedCount)

const listEl = document.querySelector('#equipment-list')
const searchInput = document.querySelector('#search-input')
const filterButtons = [...document.querySelectorAll('.filter-btn')]
const emptyStateEl = document.querySelector('#empty-state')

let currentFilter = 'all'
let searchQuery = ''

function getEquipmentIconMarkup(name) {
  const lower = name.toLowerCase()
  if (lower.includes('กล้อง') && !lower.includes('ขาตั้ง')) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3Z"/><circle cx="12" cy="13" r="3"/></svg>`
  }
  if (lower.includes('ไมโครโฟน') || lower.includes('ไมค์')) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>`
  }
  if (lower.includes('โปรเจกเตอร์') || lower.includes('จอ')) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/></svg>`
  }
  if (lower.includes('ลำโพง')) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="16" height="20" x="4" y="2" rx="2"/><circle cx="12" cy="14" r="4"/><path d="M12 6h.01"/></svg>`
  }
  if (lower.includes('แท็บเล็ต')) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="16" height="20" x="4" y="2" rx="2"/><line x1="12" x2="12.01" y1="18" y2="18"/></svg>`
  }
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>`
}

function renderList() {
  if (!listEl) return

  const filtered = items.filter((item) => {
    const matchesFilter =
      currentFilter === 'all' ||
      (currentFilter === 'available' && item.available) ||
      (currentFilter === 'borrowed' && !item.available)

    const matchesSearch = item.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
    return matchesFilter && matchesSearch
  })

  listEl.innerHTML = ''

  for (const [index, item] of filtered.entries()) {
    const li = document.createElement('li')
    li.style.animationDelay = `${index * 40}ms`

    const itemMain = document.createElement('div')
    itemMain.className = 'item-main'

    const iconWrap = document.createElement('span')
    iconWrap.className = 'item-icon'
    iconWrap.setAttribute('aria-hidden', 'true')
    iconWrap.innerHTML = getEquipmentIconMarkup(item.name)

    const info = document.createElement('div')
    info.className = 'item-info'

    const nameEl = document.createElement('span')
    nameEl.className = 'item-name'
    nameEl.textContent = item.name

    const codeEl = document.createElement('span')
    codeEl.className = 'item-code'
    codeEl.textContent = `รหัสอุปกรณ์ #${String(item.id).padStart(2, '0')}`

    info.append(nameEl, codeEl)
    itemMain.append(iconWrap, info)

    const badge = document.createElement('span')
    badge.className = `status-badge ${item.available ? 'is-available' : 'is-borrowed'}`

    const dot = document.createElement('span')
    dot.className = 'status-dot'
    dot.setAttribute('aria-hidden', 'true')

    const statusText = document.createElement('span')
    statusText.textContent = item.available ? 'ว่าง' : 'ถูกยืม'

    badge.append(dot, statusText)
    li.append(itemMain, badge)
    listEl.append(li)
  }

  if (emptyStateEl) {
    emptyStateEl.hidden = filtered.length > 0
  }
}

// CP5: แสดงอุปกรณ์แต่ละชิ้นใน <ul id="equipment-list"> พร้อมคำว่า "ว่าง" หรือ "ถูกยืม"
renderList()

if (searchInput) {
  searchInput.addEventListener('input', (event) => {
    searchQuery = event.target.value
    renderList()
  })
}

for (const button of filterButtons) {
  button.addEventListener('click', () => {
    currentFilter = button.dataset.filter ?? 'all'
    for (const btn of filterButtons) {
      const active = btn === button
      btn.classList.toggle('is-active', active)
      btn.setAttribute('aria-selected', String(active))
    }
    renderList()
  })
}
