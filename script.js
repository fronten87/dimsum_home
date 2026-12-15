
"use strict";

const WHATSAPP_NUMBER = "6287828034141";

const products = {
  original6: { name: "Dimsum Original - Box Isi 6", price: 25000 },
  original8: { name: "Dimsum Original - Box Isi 8", price: 32000 },
  mentai6: { name: "Dimsum Mentai - Box Isi 6", price: 30000 },
  mentai8: { name: "Dimsum Mentai - Box Isi 8", price: 38000 }
};

let cart = {};

const byId = (id) => document.getElementById(id);

function rupiah(number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(number);
}

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem("dimsumHouseCart") || "{}");
    if (saved && typeof saved === "object" && !Array.isArray(saved)) {
      Object.keys(products).forEach((key) => {
        const amount = Number(saved[key]);
        if (Number.isInteger(amount) && amount > 0 && amount < 1000) {
          cart[key] = amount;
        }
      });
    }
  } catch (error) {
    cart = {};
  }
}

function saveCart() {
  try {
    localStorage.setItem("dimsumHouseCart", JSON.stringify(cart));
  } catch (error) {
    console.warn("Keranjang tidak dapat disimpan.", error);
  }
}

function getCount() {
  return Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
}

function getTotal() {
  return Object.entries(cart).reduce((sum, [key, quantity]) => {
    return sum + products[key].price * quantity;
  }, 0);
}

function renderCart() {
  byId("cartCount").textContent = getCount();
  byId("cartSubtotal").textContent = rupiah(getTotal());

  const entries = Object.entries(cart).filter(([, quantity]) => quantity > 0);

  if (entries.length === 0) {
    byId("cartItems").innerHTML = '<p class="empty-cart">Keranjang masih kosong 🥟</p>';
    return;
  }

  byId("cartItems").innerHTML = entries.map(([key, quantity]) => {
    const product = products[key];

    return `
      <div class="cart-item">
        <div>
          <h4>${product.name}</h4>
          <p>${rupiah(product.price * quantity)}</p>
        </div>
        <div class="quantity-control">
          <button type="button" data-action="minus" data-key="${key}" aria-label="Kurangi">−</button>
          <span>${quantity}</span>
          <button type="button" data-action="plus" data-key="${key}" aria-label="Tambah">+</button>
        </div>
      </div>
    `;
  }).join("");
}

function showToast(message) {
  const toast = byId("toast");
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function addProduct(key) {
  if (!products[key]) return;

  cart[key] = (cart[key] || 0) + 1;
  saveCart();
  renderCart();
  showToast(products[key].name + " ditambahkan!");
}

function updateQuantity(key, change) {
  if (!products[key]) return;

  cart[key] = (cart[key] || 0) + change;
  if (cart[key] <= 0) delete cart[key];

  saveCart();
  renderCart();
}

function openCart() {
  byId("cartDrawer").classList.add("open");
  byId("cartBackdrop").classList.add("active");
  byId("cartDrawer").setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeCart() {
  byId("cartDrawer").classList.remove("open");
  byId("cartBackdrop").classList.remove("active");
  byId("cartDrawer").setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function checkout() {
  const entries = Object.entries(cart).filter(([, quantity]) => quantity > 0);

  if (entries.length === 0) {
    showToast("Keranjang kamu masih kosong!");
    return;
  }

  const name = byId("customerName").value.trim();
  const address = byId("customerAddress").value.trim();
  const note = byId("customerNote").value.trim();

  if (!name || !address) {
    showToast("Isi nama dan alamat terlebih dahulu.");
    if (!name) byId("customerName").focus();
    else byId("customerAddress").focus();
    return;
  }

  let message = "Halo Dimsum House! Saya ingin memesan:\n\n";

  entries.forEach(([key, quantity], index) => {
    const product = products[key];
    message += `${index + 1}. ${product.name}\n`;
    message += `   ${quantity} box x ${rupiah(product.price)} = ${rupiah(product.price * quantity)}\n`;
  });

  message += `\nTotal pesanan: ${rupiah(getTotal())}`;
  message += `\nNama: ${name}`;
  message += `\nAlamat: ${address}`;

  if (note) message += `\nCatatan: ${note}`;

  message += "\n\nMohon konfirmasi pesanan saya. Terima kasih!";

  const url = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(message);
  window.open(url, "_blank");
}

document.addEventListener("DOMContentLoaded", () => {
  loadCart();
  renderCart();

  byId("year").textContent = new Date().getFullYear();

  document.querySelectorAll("[data-add]").forEach((button) => {
    button.addEventListener("click", () => addProduct(button.dataset.add));
  });

  byId("openCart").addEventListener("click", openCart);
  byId("closeCart").addEventListener("click", closeCart);
  byId("cartBackdrop").addEventListener("click", closeCart);
  byId("checkoutButton").addEventListener("click", checkout);

  byId("cartItems").addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    updateQuantity(
      button.dataset.key,
      button.dataset.action === "plus" ? 1 : -1
    );
  });

  byId("menuToggle").addEventListener("click", () => {
    byId("navLinks").classList.toggle("active");
  });

  document.querySelectorAll("#navLinks a").forEach((link) => {
    link.addEventListener("click", () => byId("navLinks").classList.remove("active"));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeCart();
  });
});
