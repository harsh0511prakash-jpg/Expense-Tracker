// Premium Expense Tracker — script.js
// Uses LocalStorage to persist expenses and currency setting

const LS_KEY = 'expense_tracker_expenses_v1'
const LS_CURRENCY = 'expense_tracker_currency_v1'

// App state
let expenses = []
let currency = localStorage.getItem(LS_CURRENCY) || 'USD'

// Elements
const form = document.getElementById('expense-form')
const titleInput = document.getElementById('title')
const amountInput = document.getElementById('amount')
const categoryInput = document.getElementById('category')
const dateInput = document.getElementById('date')
const addBtn = document.getElementById('add-btn')
const clearBtn = document.getElementById('clear-btn')
const bodyEl = document.getElementById('expenses-body')
const totalEl = document.getElementById('total-amount')
const countEl = document.getElementById('count')
const categoryTotalsEl = document.getElementById('category-totals')
const emptyState = document.getElementById('empty-state')
const sortSelect = document.getElementById('sort')
const currencySelect = document.getElementById('currency')

currencySelect.value = currency

// Utilities
const formatMoney = (value) => {
  try{
    return new Intl.NumberFormat(undefined, {style:'currency', currency}).format(value)
  }catch(e){
    return `${value.toFixed(2)}`
  }
}

const save = () => localStorage.setItem(LS_KEY, JSON.stringify(expenses))
const load = () => JSON.parse(localStorage.getItem(LS_KEY) || '[]')

// Render functions
function render(){
  // Sort
  const sort = sortSelect.value
  let list = [...expenses]
  switch(sort){
    case 'date_asc': list.sort((a,b)=> new Date(a.date)-new Date(b.date)); break
    case 'date_desc': list.sort((a,b)=> new Date(b.date)-new Date(a.date)); break
    case 'amount_asc': list.sort((a,b)=> a.amount - b.amount); break
    case 'amount_desc': list.sort((a,b)=> b.amount - a.amount); break
    case 'title_asc': list.sort((a,b)=> a.title.localeCompare(b.title)); break
    case 'title_desc': list.sort((a,b)=> b.title.localeCompare(a.title)); break
    default: break
  }

  bodyEl.innerHTML = ''
  if(list.length === 0){
    emptyState.style.display = 'flex'
  } else {
    emptyState.style.display = 'none'
  }

  list.forEach(exp => {
    const tr = document.createElement('tr')
    tr.innerHTML = `
      <td class="row-title">${escapeHtml(exp.title)}</td>
      <td class="row-cat">${escapeHtml(exp.category)}</td>
      <td class="amount">${formatMoney(exp.amount)}</td>
      <td>${formatDate(exp.date)}</td>
      <td><button class="btn-delete" data-id="${exp.id}" title="Delete"><i class="fa-solid fa-trash-can"></i></button></td>
    `
    bodyEl.appendChild(tr)
  })

  // Totals
  const total = expenses.reduce((s,e)=> s + Number(e.amount), 0)
  totalEl.textContent = formatMoney(total)
  countEl.textContent = expenses.length

  // Category totals
  const catMap = expenses.reduce((map,e)=>{
    map[e.category] = (map[e.category] || 0) + Number(e.amount)
    return map
  }, {})
  categoryTotalsEl.innerHTML = ''
  const categories = ['Food','Travel','Shopping','Bills','Other']
  categories.forEach(cat=>{
    const val = catMap[cat] || 0
    const row = document.createElement('div')
    row.className = 'cat-row'
    row.innerHTML = `<div>${cat}</div><div>${formatMoney(val)}</div>`
    categoryTotalsEl.appendChild(row)
  })
}

// Helpers
function formatDate(d){
  const dt = new Date(d)
  return dt.toLocaleDateString(undefined, {year:'numeric',month:'short',day:'numeric'})
}

function escapeHtml(str){
  return String(str)
    .replaceAll('&','&amp;')
    .replaceAll('<','&lt;')
    .replaceAll('>','&gt;')
    .replaceAll('"','&quot;')
    .replaceAll("'","&#039;")
}

// CRUD
function addExpense({title,amount,category,date}){
  const expense = {id:Date.now().toString(36), title, amount: Number(amount), category, date}
  expenses.push(expense)
  save()
  render()
}

function deleteExpense(id){
  expenses = expenses.filter(e=> e.id !== id)
  save()
  render()
}

function clearAll(){
  if(!confirm('Clear all expenses?')) return
  expenses = []
  save()
  render()
}

// Event handlers
form.addEventListener('submit', e => {
  e.preventDefault()
  const title = titleInput.value.trim()
  const amount = parseFloat(amountInput.value)
  const category = categoryInput.value
  const date = dateInput.value || new Date().toISOString().slice(0,10)
  if(!title || isNaN(amount)) return
  addExpense({title, amount, category, date})
  // clear input with subtle animation
  amountInput.value = ''
  titleInput.value = ''
  dateInput.value = ''
  titleInput.focus()
})

bodyEl.addEventListener('click', e => {
  const btn = e.target.closest('.btn-delete')
  if(!btn) return
  const id = btn.dataset.id
  deleteExpense(id)
})

clearBtn.addEventListener('click', clearAll)
sortSelect.addEventListener('change', render)

currencySelect.addEventListener('change', (e)=>{
  currency = e.target.value
  localStorage.setItem(LS_CURRENCY, currency)
  render()
})

// Init
function init(){
  expenses = load()
  // Pre-fill date input with today
  dateInput.value = new Date().toISOString().slice(0,10)
  render()
}

init()

// Expose for debugging (optional)
window.__expenseTracker = {addExpense, deleteExpense, getAll: ()=>expenses}
