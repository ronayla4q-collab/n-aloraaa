// Data produk awal (bisa ditambah atau diedit sendiri sesuai perkembangan)
const products = [
  {
    id: 1,
    name: "Mini Octopus Keychain",
    category: "fisik",
    price: 18000,
    description: "Gantungan kunci gurita rajut ukuran kecil, hasil latihan rajut pertama."
  },
  {
    id: 2,
    name: "Twin Cherry Charm",
    category: "fisik",
    price: 15000,
    description: "Gantungan kunci ceri kembar dengan tangkai hijau untuk tas atau pouch."
  },
  {
    id: 3,
    name: "Paket Duo Octopus & Cherry",
    category: "fisik",
    price: 30000,
    description: "Isi 1 Mini Octopus dan 1 Twin Cherry lebih hemat."
  },
  {
    id: 4,
    name: "Pola PDF: Mini Octopus (Pemula)",
    category: "digital",
    price: 10000,
    description: "File panduan pola rajut Mini Octopus bahasa Indonesia untuk pemula."
  },
  {
    id: 5,
    name: "Pola PDF: Twin Cherry (Pemula)",
    category: "digital",
    price: 10000,
    description: "File panduan pola rajut Twin Cherry lengkap dengan hitungan tusukan."
  }
];

let cart = [];
let activeFilter = "semua";

const productListEl = document.getElementById("product-list");
const cartCountEl = document.getElementById("cart-count");
const cartModalEl = document.getElementById("cart-modal");
const cartItemsEl = document.getElementById("cart-items");
const cartTotalEl = document.getElementById("cart-total");
const orderResultEl = document.getElementById("order-result");

function formatRupiah(angka) {
  return "Rp " + angka.toLocaleString("id-ID");
}

// Ganti warna preview Mini Octopus di hero
const heroOctopusEl = document.getElementById("hero-octopus");
const colorLabelEl = document.getElementById("color-label");

document.querySelectorAll(".swatch").forEach((btn) => {
  btn.addEventListener("click", () => {
    const warna = btn.dataset.color;
    const namaWarna = btn.dataset.name;
    heroOctopusEl.style.setProperty("--octo-color", warna);
    colorLabelEl.textContent = "Warna: " + namaWarna;
  });
});

// Tampilkan produk sesuai filter
function renderProducts() {
  const filtered = activeFilter === "semua"
    ? products
    : products.filter((item) => item.category === activeFilter);

  productListEl.innerHTML = filtered.map((item) => {
    const labelKategori = item.category === "digital" ? "Produk Digital" : "Aksesoris Rajut";
    const kelasBadge = item.category === "digital" ? "badge-digital" : "badge-fisik";

    return `
      <article class="product-card">
        <div>
          <span class="badge ${kelasBadge}">${labelKategori}</span>
          <h3>${item.name}</h3>
          <p>${item.description}</p>
        </div>
        <div class="product-bottom">
          <span class="price">${formatRupiah(item.price)}</span>
          <button type="button" class="btn btn-primary" onclick="addToCart(${item.id})">
            + Tambah
          </button>
        </div>
      </article>
    `;
  }).join("");
}

document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeFilter = btn.dataset.filter;
    renderProducts();
  });
});

function addToCart(id) {
  const produk = products.find((p) => p.id === id);
  if (!produk) return;

  const sudahAda = cart.find((c) => c.id === id);
  if (sudahAda) {
    sudahAda.qty += 1;
  } else {
    cart.push({ ...produk, qty: 1 });
  }

  orderResultEl.classList.add("hidden");
  updateCart();
}

function updateQty(id, delta) {
  const item = cart.find((c) => c.id === id);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((c) => c.id !== id);
  }
  updateCart();
}

function updateCart() {
  const totalItem = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalHarga = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  cartCountEl.textContent = totalItem;
  cartTotalEl.textContent = formatRupiah(totalHarga);

  if (cart.length === 0) {
    cartItemsEl.innerHTML = `<p style="color:#6b7280; font-size:14px;">Keranjang masih kosong.</p>`;
    return;
  }

  cartItemsEl.innerHTML = cart.map((item) => `
    <div class="cart-row">
      <div>
        <strong>${item.name}</strong><br />
        <small style="color:#6b7280;">${formatRupiah(item.price)}</small>
      </div>
      <div class="qty-controls">
        <button type="button" onclick="updateQty(${item.id}, -1)">-</button>
        <span>${item.qty}</span>
        <button type="button" onclick="updateQty(${item.id}, 1)">+</button>
      </div>
    </div>
  `).join("");
}

document.getElementById("open-cart-btn").addEventListener("click", () => {
  cartModalEl.classList.remove("hidden");
});

document.getElementById("close-cart-btn").addEventListener("click", () => {
  cartModalEl.classList.add("hidden");
});

document.getElementById("checkout-btn").addEventListener("click", () => {
  if (cart.length === 0) return;

  const adaDigital = cart.some((item) => item.category === "digital");
  const daftarItem = cart.map((item) => `- ${item.name} (${item.qty}x)`).join("<br>");

  orderResultEl.innerHTML = `
    <strong>Ringkasan Pesanan:</strong><br>
    ${daftarItem}<br><br>
    ${adaDigital
      ? "Catatan: Produk digital siap dikirim/diunduh setelah konfirmasi pembayaran."
      : "Catatan: Aksesoris rajut fisik diproses sesuai antrean pembuatan."}
  `;
  orderResultEl.classList.remove("hidden");
});

renderProducts();
updateCart();