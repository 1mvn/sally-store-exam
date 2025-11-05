const url = 'https://68fb589994ec96066025b88a.mockapi.io/products';
let editId = null;
const productsContainer = document.querySelector('.products');
const modalArea = document.querySelector('.modal-area');
const form = document.getElementById('productForm');
const searchInput = document.getElementById('searchInput');

async function getProducts() {
  try {
    const res = await fetch(url);
    const data = await res.json();
    updateProductList(data);
  } catch (error) {
    console.error(error);
  }
}

function updateProductList(data) {
  productsContainer.innerHTML = ''; 
  data.forEach(el => {
    const card = createProductCard(el);
    productsContainer.append(card);
  });
}

function createProductCard(el) {
  const card = document.createElement('div');
  card.classList.add('card');
  card.innerHTML = `
    <img src="${el.image}" alt="${el.name}">
    <div class="info">
      <b>${el.name}</b>
      <p>${el.price}$</p>
    </div>
    <p>${el.description}</p>
    <div class="actions">
      <button class="editBtn"><i class="fa-solid fa-user-pen"></i></button>
      <button class="deleteBtn"><i class="fa-solid fa-user-slash"></i></button>
    </div>
  `;

  card.querySelector('.deleteBtn').addEventListener('click', () => deleteProduct(el.id));
  card.querySelector('.editBtn').addEventListener('click', () => openEditModal(el));

  return card;
}

async function deleteProduct(id) {
  try {
    await fetch(`${url}/${id}`, { method: 'DELETE' });
    getProducts(); 
  } catch (err) {
    console.error(err);
  }
}

function openEditModal(product) {
  editId = product.id;
  document.querySelector('.modal-area').classList.remove('hidden');
  document.getElementById('name').value = product.name;
  document.getElementById('price').value = product.price;
  document.getElementById('image').value = product.image;
  document.getElementById('description').value = product.description;
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const name = document.getElementById('name').value.trim();
  const price = document.getElementById('price').value.trim();
  const image = document.getElementById('image').value.trim();
  const description = document.getElementById('description').value.trim();

  if (!name || !price || !image) {
    alert('Please fill all required fields.');
    return;
  }

  const newProduct = { name, price, image, description };

  try {
    if (editId) {
      await updateProduct(editId, newProduct);
      editId = null;
    } else {
      await createProduct(newProduct);
    }

    document.querySelector('.modal-area').classList.add('hidden');
    form.reset();
    getProducts();  
  } catch (error) {
    console.error(error);
  }
});

async function createProduct(product) {
  await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(product),
  });
}

async function updateProduct(id, product) {
  await fetch(`${url}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(product),
  });
}

document.getElementById('addProduct').addEventListener('click', () => {
  document.querySelector('.modal-area').classList.remove('hidden');
  form.reset();
  editId = null;
});

document.getElementById('closeModal').addEventListener('click', () => {
  document.querySelector('.modal-area').classList.add('hidden');
});

searchInput.addEventListener('input', () => {
  const filter = searchInput.value.toLowerCase();
  filterProducts(filter);
});

function filterProducts(filter) {
  const cards = document.querySelectorAll('.products .card');
  cards.forEach(card => {
    const name = card.querySelector('.info b').textContent.toLowerCase();
    card.style.display = name.includes(filter) ? '' : 'none';
  });
}

getProducts();

