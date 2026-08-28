let allUsers = []
let activeField = "all"

const searchInput = document.getElementById("searchInput")
const clearBtn = document.getElementById("clearBtn")
const statusEl = document.getElementById("status")
const usersListEl = document.getElementById("usersList")
const filterChips = document.getElementById("filterChips")

async function fetchUsers() {
  statusEl.textContent = "Carregando clientes..."
  usersListEl.innerHTML = Array(6).fill('<div class="skeleton"></div>').join("")

  try {
    const response = await fetch("https://jsonplaceholder.typicode.com/users")

    if (!response.ok) {
      throw new Error("Erro na requisição: " + response.status)
    }

    allUsers = await response.json()
    searchInput.disabled = false
    searchInput.focus()

    applyFilters()
  } catch (error) {
    usersListEl.innerHTML = `<div class="error-state">Erro ao carregar clientes: ${error.message}</div>`
    statusEl.textContent = ""
  }
}

function getFieldValue(user, field) {
  switch (field) {
    case "name":
      return user.name
    case "email":
      return user.email
    case "phone":
      return user.phone
    case "city":
      return user.address.city
    case "company":
      return user.company.name
    default:
      return null
  }
}

function matches(user, term, field) {
  if (field !== "all") {
    return getFieldValue(user, field).toLowerCase().includes(term)
  }
  return (
    user.name.toLowerCase().includes(term) ||
    user.username.toLowerCase().includes(term) ||
    user.email.toLowerCase().includes(term) ||
    user.phone.toLowerCase().includes(term) ||
    user.address.city.toLowerCase().includes(term) ||
    user.company.name.toLowerCase().includes(term)
  )
}

function highlight(text, term) {
  if (!term) return text
  const regex = new RegExp(
    `(${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`,
    "ig",
  )
  return text.replace(regex, "<mark>$1</mark>")
}

function applyFilters() {
  const term = searchInput.value.toLowerCase().trim()
  clearBtn.classList.toggle("visible", term.length > 0)

  const filtered = allUsers.filter((user) => matches(user, term, activeField))

  renderUsers(filtered, term)

  statusEl.textContent = term
    ? `${filtered.length} de ${allUsers.length} clientes encontrados para "${searchInput.value}"`
    : `${allUsers.length} clientes carregados.`
}

function renderUsers(users, term) {
  usersListEl.innerHTML = ""

  if (users.length === 0) {
    usersListEl.innerHTML =
      '<div class="empty-state">Nenhum cliente encontrado com esse critério.</div>'
    return
  }

  users.forEach((user) => {
    const initials = user.name
      .split(" ")
      .slice(0, 2)
      .map((n) => n[0])
      .join("")
      .toUpperCase()

    const card = document.createElement("div")
    card.className = "client-card"
    card.innerHTML = `
        <div class="avatar">${initials}</div>
        <div class="client-info">
          <h3>${highlight(user.name, term)}</h3>
          <p class="username">@${highlight(user.username, term)}</p>
          <div class="detail-row">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16v16H4z" opacity="0"/><path d="M3 7l9 6 9-6M3 7v10h18V7"/></svg>
            ${highlight(user.email, term)}
          </div>
          <div class="detail-row">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.12.9.34 1.79.66 2.65a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.43-1.27a2 2 0 012.11-.45c.86.32 1.75.54 2.65.66A2 2 0 0122 16.92z"/></svg>
            ${highlight(user.phone, term)}
          </div>
          <div class="detail-row">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
            ${highlight(user.address.city, term)}
          </div>
          <div class="detail-row">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18M5 21V7l7-4 7 4v14M9 9h1M9 13h1M14 9h1M14 13h1M9 21v-4h6v4"/></svg>
            ${highlight(user.company.name, term)}
          </div>
        </div>
      `
    usersListEl.appendChild(card)
  })
}

function clearSearch() {
  searchInput.value = ""
  applyFilters()
  searchInput.focus()
}

searchInput.addEventListener("input", applyFilters)

filterChips.addEventListener("click", (e) => {
  const chip = e.target.closest(".chip")
  if (!chip) return

  document
    .querySelectorAll(".chip")
    .forEach((c) => c.classList.remove("active"))
  chip.classList.add("active")
  activeField = chip.dataset.field

  if (allUsers.length) applyFilters()
})
