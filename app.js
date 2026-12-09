const products = [
  { id: 'espresso', name: 'Espresso', description: 'Court, intense et généreux.', price: 2.2, category: 'chaudes', icon: '☕', tag: 'Le classique' },
  { id: 'cappuccino', name: 'Cappuccino', description: 'Espresso, lait velouté & cacao.', price: 4.5, category: 'chaudes', icon: '🥛', tag: 'Tout doux' },
  { id: 'the', name: 'Thé du moment', description: 'Une infusion pleine de douceur.', price: 3.8, category: 'chaudes', icon: '🍵', tag: '' },
  { id: 'chocolat', name: 'Chocolat chaud', description: 'Onctueux, comme un câlin.', price: 4.2, category: 'chaudes', icon: '🍫', tag: '' },
  { id: 'limonade', name: 'Limonade maison', description: 'Citron frais & pétillant.', price: 4.8, category: 'fraiches', icon: '🍋', tag: 'Fait maison' },
  { id: 'the-glace', name: 'Thé glacé', description: 'Infusé maison, juste ce qu’il faut de frais.', price: 4.5, category: 'fraiches', icon: '🧊', tag: '' },
  { id: 'jus-orange', name: 'Jus d’orange pressé', description: 'Des oranges pressées à la minute.', price: 5.5, category: 'fraiches', icon: '🍊', tag: 'Pressé minute' },
  { id: 'eau', name: 'Eau pétillante', description: 'Bien fraîche, bien désaltérante.', price: 3.2, category: 'fraiches', icon: '💧', tag: '' },
  { id: 'verre-vin', name: 'Verre de vin', description: 'Rouge, blanc ou rosé du moment.', price: 6.5, category: 'vins-bieres', icon: '🍷', tag: 'Demandez conseil' },
  { id: 'biere', name: 'Bière pression', description: 'Blonde locale, 25 cl.', price: 5.5, category: 'vins-bieres', icon: '🍺', tag: 'Locale' },
  { id: 'planche', name: 'Planche à partager', description: 'Fromages & charcuteries du coin.', price: 16, category: 'tapas', icon: '🧀', tag: 'À partager' },
  { id: 'olives', name: 'Olives marinées', description: 'Herbes fraîches et huile d’olive.', price: 5, category: 'tapas', icon: '🫒', tag: '' },
  { id: 'houmous', name: 'Houmous & pain pita', description: 'Crémeux, citronné, à tomber.', price: 8, category: 'tapas', icon: '🥙', tag: 'Végétarien' },
  { id: 'croque', name: 'Croque du Kiosque', description: 'Pain doré, jambon & fromage fondant.', price: 11, category: 'tapas', icon: '🥪', tag: 'Le chouchou' }
];

const cart = new Map();
const money = amount => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(amount);
const grid = document.querySelector('#menu-grid');
const orderLines = document.querySelector('#order-lines');
const toast = document.querySelector('#toast');
let toastTimer;

function renderMenu(category = 'tous') {
  const visible = category === 'tous' ? products : products.filter(product => product.category === category);
  grid.innerHTML = visible.map(product => `
    <article class="product-card">
      <div class="product-illustration category-${product.category}"><span class="product-icon" aria-hidden="true">${product.icon}</span>${product.tag ? `<span class="product-tag">${product.tag}</span>` : ''}</div>
      <div class="product-info"><div class="product-copy"><h3>${product.name}</h3><p>${product.description}</p></div>
      <div class="product-bottom"><strong>${money(product.price)}</strong><button class="add-button" type="button" data-add="${product.id}" aria-label="Ajouter ${product.name} au panier">+</button></div></div>
    </article>`).join('');
}

function renderCart() {
  const entries = [...cart.entries()];
  const count = entries.reduce((sum, [, quantity]) => sum + quantity, 0);
  const total = entries.reduce((sum, [id, quantity]) => sum + products.find(product => product.id === id).price * quantity, 0);
  document.querySelector('#cart-count').textContent = count;
  document.querySelector('#order-total').textContent = money(total);
  document.querySelector('#submit-order').disabled = count === 0;
  if (!entries.length) {
    orderLines.innerHTML = '<p class="empty-order">Votre panier attend ses premières gourmandises ✨</p>';
    return;
  }
  orderLines.innerHTML = entries.map(([id, quantity]) => {
    const product = products.find(item => item.id === id);
    return `<div class="order-line"><div><strong>${product.name}</strong><small>${money(product.price)} × ${quantity}</small></div><div class="quantity-control"><button type="button" data-change="${id}" data-delta="-1" aria-label="Retirer un ${product.name}">−</button><span>${quantity}</span><button type="button" data-change="${id}" data-delta="1" aria-label="Ajouter un ${product.name}">+</button></div></div>`;
  }).join('');
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 2600);
}

grid.addEventListener('click', event => {
  const button = event.target.closest('[data-add]');
  if (!button) return;
  const id = button.dataset.add;
  cart.set(id, (cart.get(id) || 0) + 1);
  renderCart();
  showToast(`${products.find(product => product.id === id).name} ajouté à votre commande`);
});

orderLines.addEventListener('click', event => {
  const button = event.target.closest('[data-change]');
  if (!button) return;
  const id = button.dataset.change;
  const quantity = (cart.get(id) || 0) + Number(button.dataset.delta);
  if (quantity <= 0) cart.delete(id); else cart.set(id, quantity);
  renderCart();
});

document.querySelectorAll('.category-tab').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.category-tab').forEach(tab => {
      const active = tab === button;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    renderMenu(button.dataset.category);
  });
});

document.querySelectorAll('.seat-option').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.seat-option').forEach(option => {
      const selected = option === button;
      option.classList.toggle('selected', selected);
      option.setAttribute('aria-pressed', String(selected));
    });
  });
});

document.querySelector('#submit-order').addEventListener('click', () => {
  const seat = document.querySelector('.seat-option.selected strong').textContent;
  const table = document.querySelector('#table-number').value.trim();
  showToast(`Commande prête ! ${seat}${table ? ` · Table ${table}` : ''}. À régler au comptoir.`);
  cart.clear();
  renderCart();
});

renderMenu();
renderCart();
