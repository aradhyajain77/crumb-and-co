const COOKIES = [
  { id: "double-choco", name: "Double Chocolate", price: 149, mood: "choco", tag: "BESTSELLER", desc: "Rich cocoa dough loaded with molten dark chunks.", img: "images/Dark%20Chocolate.png", splash: "images/dark%20chocolate%20splash.png", veg: "100% Pure Veg", warmNote: "Air-fry 160°C for 2 min or microwave 12s for molten core", pairNote: "Cold milk or hot espresso" },
  { id: "classic-chip", name: "Classic Choco Chip", price: 139, mood: "choco", tag: "CLASSIC", desc: "Golden edges, soft centre, timeless chocolate chips.", img: "images/Chocolate.png", splash: "images/mix%20splash%20without%20bg.png", veg: "100% Pure Veg", warmNote: "Microwave 10–12s for gooey chips", pairNote: "Classic chai or cold brew" },
  { id: "choco-fudge-mix", name: "Choco Fudge Mix", price: 159, mood: "choco", tag: "RICH", desc: "Layered chocolate chunk dough with fudge drizzle.", img: "images/chocolate%20mix.png", splash: "images/chocolate%20splash.png", veg: "100% Pure Veg", warmNote: "Warm 12s; let rest 30s before biting", pairNote: "Vanilla bean ice cream" },
  { id: "strawberry-cream", name: "Strawberry Cream", price: 159, mood: "fruity", tag: "NEW", desc: "Berry-kissed cookie finished with silky strawberry glaze.", img: "images/Strawberry.png", splash: "images/strawberry%20splash.png", veg: "100% Pure Veg", warmNote: "Best chilled 15 min or room temp", pairNote: "Iced latte or matcha" },
  { id: "red-velvet", name: "Red Velvet Swirl", price: 169, mood: "fruity", tag: "LIMITED", desc: "Velvety cocoa crumb with cream-cheese style drizzle.", img: "images/Red%20Velvet.png", splash: "images/red%20velvet%20splash.png", veg: "100% Pure Veg", warmNote: "Warm 8s only so glaze stays silky", pairNote: "Cold coffee" },
  { id: "berry-bliss", name: "Berry Glaze Bite", price: 165, mood: "fruity", tag: "SWEET", desc: "Soft vanilla-berry crumb with bright fruit icing.", img: "images/MIX.png", splash: "images/mix%20splash%20without%20bg.png", veg: "100% Pure Veg", warmNote: "Serve at room temperature", pairNote: "Sparkling lemonade" },
  { id: "pista-rose", name: "Pistachio Rose", price: 179, mood: "nutty", tag: "CHEF PICK", desc: "Roasted pistachio crunch with a delicate floral finish.", img: "images/pista%20and%20rose.png", splash: "images/pista%20splash.png", veg: "100% Pure Veg", warmNote: "Warm 8–10s to wake up roasted nuts", pairNote: "Cardamom chai" },
  { id: "roasted-almond", name: "Nutty Crunch Box Pick", price: 175, mood: "nutty", tag: "CRUNCH", desc: "Toasted nut clusters folded into buttery dough.", img: "images/Chocolate.png", splash: "images/chocolate%20splash.png", veg: "100% Pure Veg", warmNote: "Air-fry 90s for crisp edges", pairNote: "Black coffee" },
  { id: "espresso-mocha", name: "Espresso Mocha", price: 169, mood: "brew", tag: "MOOD", desc: "Roasted coffee notes folded into dark fudge batter.", img: "images/chocolate%20mix.png", splash: "images/chocolate%20splash.png", veg: "100% Pure Veg", warmNote: "Warm 10s for cafe aroma", pairNote: "Cortado or cold foam" }
];

const WHEEL_PERKS = [
  { label: "15% OFF", note: "15% off unlocked! Code copy karke bag mein apply karo.", code: "CRUMB15" },
  { label: "FREE DELIVERY", note: "Free delivery unlocked! Code copy karke bag mein apply karo.", code: "CRUMBFREE" },
  { label: "25% OFF", note: "25% off unlocked! Code copy karke bag mein apply karo.", code: "CRUMB25" },
  { label: "BUY 1 GET 1", note: "Buy 1 Get 1 Free (min 2 items)! Code copy karke bag mein apply karo.", code: "CRUMBBOGO" },
  { label: "TRY AGAIN", note: "Oops! Is baar koi offer nahi mila.", code: "" }
];

const VALID_PROMOS = ["CRUMB15", "CRUMBFREE", "CRUMB25", "CRUMBBOGO"];
const MAX_SPINS = 3;

const STORAGE_KEYS = {
  cart: "crumb_cart_v1",
  promo: "crumb_promo_v1",
  lastBag: "crumb_last_bag_v1",
  orders: "crumb_orders_v1",
  spins: "crumb_spins_v1"
};

let cart = JSON.parse(localStorage.getItem(STORAGE_KEYS.cart) || "[]");
let activePromo = VALID_PROMOS.includes(localStorage.getItem(STORAGE_KEYS.promo) || "")
  ? localStorage.getItem(STORAGE_KEYS.promo)
  : "";
let boxSlots = Array(6).fill(null);
let selectedGiftFlavors = new Set(["Double Chocolate", "Strawberry Cream"]);
let quizState = { base: "choco", texture: "soft", sweet: "balanced" };
let latestOrderSnapshot = null;
let wheelDeg = 0;
let spinCount = Number(localStorage.getItem(STORAGE_KEYS.spins) || 0);
let isSpinning = false;

const $ = (id) => document.getElementById(id);

function formatINR(val) {
  return `₹${Math.max(0, Math.round(val))}`;
}

function getChanceText(left) {
  if (left === 2) return "2 chances left";
  if (left === 1) return "Last 1 chance left!";
  return "No chances left";
}

function showToast(message, type = "success") {
  let stack = $("toastStack");
  if (!stack) {
    stack = document.createElement("div");
    stack.id = "toastStack";
    stack.className = "toast-stack";
    stack.setAttribute("aria-live", "polite");
    document.body.appendChild(stack);
  }

  const toast = document.createElement("div");
  toast.className = `toast toast--${type}`;
  toast.textContent = message;
  stack.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("toast--out");
    setTimeout(() => toast.remove(), 240);
  }, 2400);
}

function pulseCartButton() {
  const btn = $("openCart");
  if (!btn) return;
  btn.classList.remove("tray-bounce");
  void btn.offsetWidth;
  btn.classList.add("tray-bounce");
}

function saveCartState() {
  localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
  localStorage.setItem(STORAGE_KEYS.promo, activePromo);
}

function openCookieGuide(cookieId) {
  const cookie = COOKIES.find((c) => c.id === cookieId);
  if (!cookie) return;
  if ($("infoTag")) $("infoTag").textContent = cookie.tag;
  if ($("infoTitle")) $("infoTitle").textContent = cookie.name;
  if ($("infoDesc")) $("infoDesc").textContent = cookie.desc;
  if ($("infoMetaBox")) {
    $("infoMetaBox").innerHTML = `
      <div class="bill-row"><span>Dietary</span><strong>${cookie.veg}</strong></div>
      <div class="bill-row"><span>Warm-up Guide</span><strong>${cookie.warmNote}</strong></div>
      <div class="bill-row bill-row--muted"><span>Best Pairing</span><span>${cookie.pairNote}</span></div>
      <div class="bill-row bill-row--muted"><span>Storage</span><span>Airtight up to 4 days; freeze up to 3 weeks</span></div>
    `;
  }
  if ($("infoAddBtn")) {
    $("infoAddBtn").onclick = () => {
      addToCart({ name: cookie.name, price: cookie.price, img: cookie.img });
      closeModal("cookieInfoModal");
      openDrawer();
    };
  }
  openModal("cookieInfoModal");
}

function renderProducts(filter = "all") {
  const grid = $("productGrid");
  if (!grid) return;
  const list = filter === "all" ? COOKIES : COOKIES.filter((c) => c.mood === filter);

  grid.innerHTML = list.map((c) => `
    <article class="product-card" data-id="${c.id}">
      <div class="product-image">
        <span class="product-tag">${c.tag}</span>
        <img src="${c.img}" alt="${c.name}" class="base-img">
        <img src="${c.splash}" alt="${c.name} glaze splash" class="splash-img">
      </div>
      <div class="product-info">
        <span class="veg-badge">${c.veg}</span>
        <h3>${c.name} <button type="button" class="info-trigger" data-info="${c.id}">Guide</button></h3>
        <p>${c.desc}</p>
        <div class="product-bottom">
          <strong>${formatINR(c.price)}</strong>
          <button type="button" class="add-btn" data-add="${c.id}">+ ADD</button>
        </div>
      </div>
    </article>
  `).join("");
}

function computeBill() {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const delivery = subtotal === 0 ? 0 : subtotal >= 599 ? 0 : 49;
  let discount = 0;

  if (subtotal > 0 && activePromo) {
    if (activePromo === "CRUMB15") {
      discount = Math.round(subtotal * 0.15);
    } else if (activePromo === "CRUMB25") {
      discount = Math.round(subtotal * 0.25);
    } else if (activePromo === "CRUMBFREE") {
      discount = delivery;
    } else if (activePromo === "CRUMBBOGO") {
      const unitPrices = [];
      cart.forEach((item) => {
        for (let i = 0; i < item.qty; i++) unitPrices.push(item.price);
      });
      if (unitPrices.length >= 2) {
        unitPrices.sort((a, b) => a - b);
        discount = unitPrices[0]; // Sabse sasta 1 item FREE
      }
    }
  }

  const total = Math.max(0, subtotal + delivery - discount);
  return { subtotal, delivery, discount, total };
}

function renderBillUI() {
  const count = cart.reduce((s, i) => s + i.qty, 0);
  const bill = computeBill();

  if ($("cartCount")) $("cartCount").textContent = count;
  if ($("cartTotal")) $("cartTotal").textContent = formatINR(bill.total);

  const mobileBar = $("mobileBagBar");
  if (mobileBar) {
    const modalOpen = Boolean(document.querySelector(".checkout-modal.active"));
    const showBar = count > 0 && !modalOpen;
    mobileBar.hidden = !showBar;
    mobileBar.style.display = showBar ? "flex" : "none";
    if ($("mobileBagText")) $("mobileBagText").textContent = `${count} items · ${formatINR(bill.total)}`;
  }

  const nudge = $("cartNudge");
  if (nudge) {
    if (bill.subtotal === 0) nudge.hidden = true;
    else if (activePromo === "CRUMBFREE" || bill.subtotal >= 599) {
      nudge.hidden = false;
      nudge.textContent = "Free delivery unlocked ♡";
    } else {
      nudge.hidden = false;
      nudge.textContent = `Add ${formatINR(599 - bill.subtotal)} more for free delivery!`;
    }
  }

  const container = $("cartItems");
  if (!container) return;

  if (!cart.length) {
    container.innerHTML = `<p class="empty-cart">Your bag is waiting for cookies!</p>`;
    return;
  }
  const itemsHtml = cart.map((item, idx) => `
    <div class="cart-item">
      <img src="${item.img}" alt="${item.name}">
      <div class="cart-item-info">
        <strong>${item.name}</strong>
        <p>${formatINR(item.price)} each${item.meta ? ` · ${item.meta}` : ""}</p>
        <div class="quantity-controls">
          <button type="button" data-qty="${idx}" data-delta="-1">−</button>
          <span>${item.qty}</span>
          <button type="button" data-qty="${idx}" data-delta="1">+</button>
        </div>
      </div>
    </div>
  `).join("");

  const billHtml = `
    <div class="bill-card">
      <div class="bill-card__title">Live Bill Summary</div>
      <div class="bill-row"><span>Subtotal</span><span>${formatINR(bill.subtotal)}</span></div>
      <div class="bill-row bill-row--muted"><span>Delivery</span><span>${bill.delivery === 0 ? "FREE" : formatINR(bill.delivery)}</span></div>
      ${bill.discount > 0 ? `<div class="bill-row bill-row--discount"><span>Promo (${activePromo})</span><span>−${formatINR(bill.discount)}</span></div>` : ""}
      <hr class="bill-divider">
      <div class="bill-row bill-row--total"><span>Total</span><span>${formatINR(bill.total)}</span></div>
    </div>
  `;

  container.innerHTML = itemsHtml + billHtml;
}

function addToCart(item) {
  const normalizedMeta = (item.meta || "").trim();
  const existing = cart.find((i) => i.name === item.name && (i.meta || "").trim() === normalizedMeta);
  if (existing) existing.qty += item.qty || 1;
  else cart.push({ ...item, qty: item.qty || 1, meta: normalizedMeta });

  saveCartState();
  renderBillUI();
  syncRepeatOrderBtn();
  pulseCartButton();
}

function syncRepeatOrderBtn() {
  const btn = $("repeatLastOrderBtn");
  if (!btn) return;
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.lastBag) || "[]");
  btn.hidden = !saved.length;
}

function renderBoxBuilder() {
  const palette = $("boxPalette");
  const slotsGrid = $("sixSlotsGrid");
  if (!palette || !slotsGrid) return;

  palette.innerHTML = COOKIES.map((c) => `
    <button type="button" class="palette-item" draggable="true" data-palette="${c.id}">
      <img src="${c.img}" alt="${c.name}">
      <strong>${c.name}</strong>
      <span>${formatINR(c.price)} · Tap/Drag</span>
    </button>
  `).join("");

  slotsGrid.innerHTML = boxSlots.map((cookie, i) => `
    <div class="box-slot ${cookie ? "filled" : ""}" data-slot="${i}">
      ${cookie ? `
        <button type="button" class="slot-remove" data-remove="${i}" aria-label="Remove slot ${i + 1}">✕</button>
        <img src="${cookie.img}" alt="${cookie.name}">
        <small>${cookie.name}</small>
      ` : `<span>Slot ${i + 1}</span>`}
    </div>
  `).join("");

  const filled = boxSlots.filter(Boolean);
  const boxPrice = filled.reduce((s, c) => s + c.price, 0);
  if ($("slotCounter")) $("slotCounter").textContent = `${filled.length} / 6 filled`;
  if ($("boxLivePrice")) $("boxLivePrice").textContent = formatINR(boxPrice);

  const meter = $("boxBalanceMeter");
  if (meter) {
    const moods = filled.reduce((acc, c) => ((acc[c.mood] = (acc[c.mood] || 0) + 1), acc), {});
    const summary = Object.entries(moods).map(([k, v]) => `${k}: ${v}`).join(" · ");
    meter.innerHTML = `<p class="terms-note">${filled.length ? `Flavor balance — ${summary}` : "Pick any of the 9 flavours to fill all 6 slots."}</p>`;
  }
}

function initQuizAndWheel() {
  document.querySelectorAll("#personalityQuiz .chip-row").forEach((row) => {
    row.addEventListener("click", (e) => {
      const chip = e.target.closest(".chip");
      if (!chip) return;
      row.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      quizState[row.dataset.q] = chip.dataset.val;
    });
  });

  $("findCookieBtn")?.addEventListener("click", () => {
    let pick = COOKIES[0];
    if (quizState.base === "vanilla" && quizState.texture === "soft") pick = COOKIES[3];
    else if (quizState.texture === "crunchy") pick = COOKIES[6];
    else if (quizState.sweet === "extra") pick = COOKIES[8];

    const res = $("quizResult");
    if (!res) return;
    res.hidden = false;
    res.innerHTML = `
      <p><strong>Match: ${pick.name}</strong> — ${pick.desc}</p>
      <div class="box-actions">
        <button type="button" class="ghost-btn" data-info="${pick.id}">Warm-up Guide</button>
        <button type="button" class="add-btn" data-add="${pick.id}">+ ADD ${pick.name.toUpperCase()}</button>
      </div>
    `;
  });

  const disc = $("wheelDisc");
  if (disc) {
    disc.querySelectorAll(".wheel-label").forEach((el) => el.remove());
    WHEEL_PERKS.forEach((p, idx) => {
      const lbl = document.createElement("div");
      lbl.className = `wheel-label wheel-label--${idx + 1}`;
      lbl.textContent = p.label;
      disc.appendChild(lbl);
    });
  }

  const spinBtn = $("spinWheelBtn");
  const outcome = $("wheelOutcome");

  // Lock button immediately if 3 spins already used
  if (spinCount >= MAX_SPINS && spinBtn) {
    spinBtn.disabled = true;
    spinBtn.textContent = "NO SPINS LEFT";
    if (outcome && !outcome.textContent.trim()) {
      outcome.textContent = "Aap apne 3 spins use kar chuke ho (No chances left).";
    }
  }

  spinBtn?.addEventListener("click", () => {
    if (isSpinning || !disc) return;
    if (spinCount >= MAX_SPINS) {
      showToast("No chances left! Sirf 3 spins allowed hain.", "error");
      spinBtn.disabled = true;
      spinBtn.textContent = "NO SPINS LEFT";
      return;
    }

    isSpinning = true;
    spinBtn.disabled = true;
    spinBtn.textContent = "SPINNING...";
    disc.classList.add("is-spinning");

    const idx = Math.floor(Math.random() * WHEEL_PERKS.length);
    const chosen = WHEEL_PERKS[idx];
    wheelDeg += 1080 + (360 - (idx * 72 + 36));
    disc.style.transform = `rotate(${wheelDeg}deg)`;

    setTimeout(() => {
      disc.classList.remove("is-spinning");
      spinCount += 1;
      localStorage.setItem(STORAGE_KEYS.spins, String(spinCount));

      const left = MAX_SPINS - spinCount;
      const chanceText = getChanceText(left);

      if (outcome) {
        outcome.innerHTML = chosen.code
          ? `Spin #${spinCount}: ${chosen.note} <strong>(${chanceText})</strong><br>
             <span class="promo-code-chip">
               Code: <strong>${chosen.code}</strong>
               <button type="button" class="copy-code-btn" data-copy="${chosen.code}">Copy</button>
             </span>`
          : `Spin #${spinCount}: ${chosen.note} <strong>(${chanceText})</strong>`;
      }

      if (chosen.code) {
        showToast(`Code mila: ${chosen.code}! Copy karke bag mein Apply karo.`, "success");
      } else {
        showToast(`Try Again! ${chanceText}`, "error");
      }

      if (left <= 0) {
        spinBtn.disabled = true;
        spinBtn.textContent = "NO SPINS LEFT";
      } else {
        spinBtn.disabled = false;
        spinBtn.textContent = "SPIN AGAIN";
      }

      isSpinning = false;
    }, 2950);
  });
}
function initGiftBuilder() {
  const flavorsWrap = $("giftFlavors");
  const colorSel = $("giftColor");
  const wrapSel = $("giftWrap");
  const msgInput = $("giftMessage");
  const stampsEl = $("giftStamps");

  const syncPreview = () => {
    if ($("previewMeta")) {
      $("previewMeta").textContent = `${colorSel?.value || "Blush Pink"} · ${wrapSel?.value || "Ribbon Sleeve"}`;
    }
    const msg = (msgInput?.value || "").trim() || "Happy Birthday! Enjoy something sweet ♡";
    if ($("previewMessage")) $("previewMessage").textContent = msg;
  };

  if (flavorsWrap) {
    flavorsWrap.innerHTML = COOKIES.map((c) => `
      <button type="button" class="chip ${selectedGiftFlavors.has(c.name) ? "active" : ""}" data-gift-flavor="${c.name}">
        ${c.name}
      </button>
    `).join("");

    flavorsWrap.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-gift-flavor]");
      if (!btn) return;
      const name = btn.dataset.giftFlavor;
      if (selectedGiftFlavors.has(name)) {
        if (selectedGiftFlavors.size > 1) selectedGiftFlavors.delete(name);
      } else if (selectedGiftFlavors.size < 4) {
        selectedGiftFlavors.add(name);
      } else {
        showToast("Pick up to 4 flavours for your gift box.", "error");
      }
      flavorsWrap.querySelectorAll(".chip").forEach((ch) => ch.classList.toggle("active", selectedGiftFlavors.has(ch.dataset.giftFlavor)));
    });
  }

  stampsEl?.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-msg], .chip");
    if (!btn || !stampsEl.contains(btn)) return;
    const msg = (btn.dataset.msg || btn.textContent || "").trim();
    stampsEl.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
    btn.classList.add("active");
    if (msgInput) msgInput.value = msg;
    syncPreview();
  }, true);

  colorSel?.addEventListener("change", syncPreview);
  wrapSel?.addEventListener("change", syncPreview);
  msgInput?.addEventListener("input", syncPreview);
  syncPreview();

  $("addGiftBoxBtn")?.addEventListener("click", () => {
    const msg = (msgInput?.value || "").trim() || "Happy Birthday! Enjoy something sweet ♡";
    const flavors = Array.from(selectedGiftFlavors).join(", ");
    addToCart({
      name: `Gift Box (${colorSel?.value || "Blush Pink"})`,
      price: 699,
      img: "images/MIX.png",
      meta: `${wrapSel?.value || "Ribbon Sleeve"} · [${flavors}] · "${msg}"`
    });
    showToast("Personalised gift box added to bag ♡", "success");
    openDrawer();
  });
}

function openDrawer() {
  $("cartDrawer")?.classList.add("active");
  $("cartOverlay")?.classList.add("active");
  renderBillUI();
}

function closeDrawer() {
  $("cartDrawer")?.classList.remove("active");
  $("cartOverlay")?.classList.remove("active");
  renderBillUI();
}

function openModal(id) {
  const el = $(id);
  if (!el) return;
  el.classList.add("active");
  el.setAttribute("aria-hidden", "false");
  renderBillUI();
}

function closeModal(id) {
  const el = $(id);
  if (!el) return;
  el.classList.remove("active");
  el.setAttribute("aria-hidden", "true");
  renderBillUI();
}

function renderOrderHistory() {
  const box = $("orderHistoryBox");
  if (!box) return;
  const orders = JSON.parse(localStorage.getItem(STORAGE_KEYS.orders) || "[]");
  if (!orders.length) {
    box.innerHTML = `<div class="bill-card__title">Recent Orders</div><p class="bill-row--muted">No past demo orders yet.</p>`;
    return;
  }
  box.innerHTML = `
    <div class="bill-card__title">Recent Orders (Local)</div>
    ${orders.slice(0, 3).map((o) => `
      <div class="bill-row bill-row--muted">
        <span>#${o.id} · ${o.slot}</span>
        <strong>${formatINR(o.total)}</strong>
      </div>
    `).join("")}
  `;
}

function buildWhatsappText(order) {
  const lines = [
    `Hi Crumb & Co., here is my order summary (#${order.id}):`,
    ...order.items.map((i) => `- ${i.name} x${i.qty} (${formatINR(i.price * i.qty)})`),
    `Slot: ${order.slot}${order.giftDate ? ` (${order.giftDate})` : ""}`,
    `Total: ${formatINR(order.total)}`
  ];
  return encodeURIComponent(lines.join("\n"));
}

document.addEventListener("click", async (e) => {
  const copyBtn = e.target.closest(".copy-code-btn");
  if (copyBtn) {
    const code = copyBtn.dataset.copy;
    try {
      await navigator.clipboard?.writeText(code);
      copyBtn.textContent = "Copied ✓";
      showToast(`Code ${code} copied! Bag mein paste karke Apply karo.`, "success");
      setTimeout(() => { copyBtn.textContent = "Copy"; }, 1200);
    } catch {
      showToast(`Code: ${code} — bag mein type karke Apply karo.`, "success");
    }
    return;
  }

  const addBtn = e.target.closest("[data-add]");
  if (addBtn) {
    const cookie = COOKIES.find((c) => c.id === addBtn.dataset.add);
    if (cookie) {
      addToCart({ name: cookie.name, price: cookie.price, img: cookie.img });
      openDrawer();
    }
    return;
  }

  const infoBtn = e.target.closest("[data-info]");
  if (infoBtn) {
    openCookieGuide(infoBtn.dataset.info);
    return;
  }

  const card = e.target.closest(".product-card");
  if (card && !e.target.closest(".add-btn, .info-trigger")) {
    openCookieGuide(card.dataset.id);
    return;
  }

  const qtyBtn = e.target.closest("[data-qty]");
  if (qtyBtn) {
    const idx = Number(qtyBtn.dataset.qty);
    const delta = Number(qtyBtn.dataset.delta);
    if (!cart[idx]) return;
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) cart.splice(idx, 1);
    saveCartState();
    renderBillUI();
    return;
  }

  const paletteBtn = e.target.closest("[data-palette]");
  if (paletteBtn) {
    const cookie = COOKIES.find((c) => c.id === paletteBtn.dataset.palette);
    const emptyIdx = boxSlots.findIndex((s) => s === null);
    if (cookie && emptyIdx !== -1) {
      boxSlots[emptyIdx] = cookie;
      renderBoxBuilder();
    } else if (emptyIdx === -1) {
      showToast("Your 6-cookie box is already full!", "error");
    }
    return;
  }

  const removeBtn = e.target.closest("[data-remove]");
  if (removeBtn) {
    boxSlots[Number(removeBtn.dataset.remove)] = null;
    renderBoxBuilder();
  }
});

function initApp() {
  renderProducts("all");
  renderBoxBuilder();
  initQuizAndWheel();
  initGiftBuilder();
  syncRepeatOrderBtn();
  renderOrderHistory();
  if ($("promoInput") && activePromo) $("promoInput").value = activePromo;
  renderBillUI();

  // Drag & drop for 6-slot box builder
  let draggedCookieId = null;
  $("boxPalette")?.addEventListener("dragstart", (e) => {
    const item = e.target.closest("[data-palette]");
    if (!item) return;
    draggedCookieId = item.dataset.palette;
    e.dataTransfer?.setData("text/plain", draggedCookieId);
  });

  $("sixSlotsGrid")?.addEventListener("dragover", (e) => {
    const slot = e.target.closest(".box-slot");
    if (!slot) return;
    e.preventDefault();
    slot.classList.add("drag-over");
  });

  $("sixSlotsGrid")?.addEventListener("dragleave", (e) => {
    e.target.closest(".box-slot")?.classList.remove("drag-over");
  });

  $("sixSlotsGrid")?.addEventListener("drop", (e) => {
    const slot = e.target.closest(".box-slot");
    if (!slot) return;
    e.preventDefault();
    slot.classList.remove("drag-over");
    const id = e.dataTransfer?.getData("text/plain") || draggedCookieId;
    const cookie = COOKIES.find((c) => c.id === id);
    if (cookie) {
      boxSlots[Number(slot.dataset.slot)] = cookie;
      renderBoxBuilder();
    }
  });

  $("openCart")?.addEventListener("click", openDrawer);
  $("mobileBagOpen")?.addEventListener("click", openDrawer);
  $("closeCart")?.addEventListener("click", closeDrawer);
  $("cartOverlay")?.addEventListener("click", closeDrawer);

  $("menuToggle")?.addEventListener("click", () => {
    document.querySelector(".nav-links")?.classList.toggle("show");
  });

  document.querySelectorAll(".nav-links a").forEach((link) => {
    link.addEventListener("click", () => {
      document.querySelector(".nav-links")?.classList.remove("show");
    });
  });

  $("flavorFilters")?.addEventListener("click", (e) => {
    const pill = e.target.closest(".filter-pill");
    if (!pill) return;
    document.querySelectorAll("#flavorFilters .filter-pill").forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
    renderProducts(pill.dataset.filter);
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  });

  $("repeatLastOrderBtn")?.addEventListener("click", () => {
    const lastBag = JSON.parse(localStorage.getItem(STORAGE_KEYS.lastBag) || "[]");
    if (!lastBag.length) return;
    lastBag.forEach((item) => addToCart(item));
    showToast("Last bag added back!", "success");
    openDrawer();
  });

  $("splashSwitcher")?.addEventListener("click", (e) => {
    const chip = e.target.closest(".splash-chip");
    if (!chip) return;
    document.querySelectorAll("#splashSwitcher .splash-chip").forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    if ($("boxPreviewImg")) $("boxPreviewImg").src = chip.dataset.base;
    if ($("boxSplashImg")) $("boxSplashImg").src = chip.dataset.splash;
  });

  $("clearBoxBtn")?.addEventListener("click", () => {
    boxSlots = Array(6).fill(null);
    renderBoxBuilder();
    showToast("6-cookie box cleared.", "success");
  });

  $("shareBoxBtn")?.addEventListener("click", async () => {
    const names = boxSlots.filter(Boolean).map((c) => c.name);
    if (!names.length) {
      showToast("Pick at least 1 cookie first!", "error");
      return;
    }
    const text = `My Crumb & Co. 6-Box: ${names.join(", ")}`;
    try {
      await navigator.clipboard?.writeText(text);
      showToast("6-Box flavours copied! Ready to share.", "success");
    } catch {
      showToast(text, "success");
    }
  });

  $("addBoxToCartBtn")?.addEventListener("click", () => {
    const filled = boxSlots.filter(Boolean);
    if (filled.length < 6) {
      showToast(`Fill all 6 slots first (${filled.length}/6 filled).`, "error");
      return;
    }
    const total = filled.reduce((s, c) => s + c.price, 0);
    addToCart({
      name: "Custom 6-Cookie Box",
      price: total,
      img: "images/MIX.png",
      meta: filled.map((c) => c.name).join(", ")
    });
    boxSlots = Array(6).fill(null);
    renderBoxBuilder();
    showToast("Custom 6-cookie box added to bag ♡", "success");
    openDrawer();
  });

  $("applyPromoBtn")?.addEventListener("click", () => {
    const code = ($("promoInput")?.value || "").trim().toUpperCase();
    if (!code) {
      activePromo = "";
      saveCartState();
      renderBillUI();
      showToast("Pehle koi promo code paste karo.", "error");
      return;
    }
    if (!VALID_PROMOS.includes(code)) {
      activePromo = "";
      saveCartState();
      renderBillUI();
      showToast("Invalid promo code! Wheel spin karke code lo.", "error");
      return;
    }
    const totalQty = cart.reduce((s, i) => s + i.qty, 0);
    if (code === "CRUMBBOGO" && totalQty < 2) {
      activePromo = code;
      saveCartState();
      renderBillUI();
      showToast("CRUMBBOGO ke liye kam se kam 2 items add karo!", "error");
      return;
    }
    activePromo = code;
    saveCartState();
    renderBillUI();
    showToast(`Applied ${activePromo} to your bag!`, "success");
  });
  $("checkoutBtn")?.addEventListener("click", () => {
    if (!cart.length) {
      showToast("Your bag is empty — add cookies first!", "error");
      return;
    }
    closeDrawer();
    openModal("checkoutModal");
  });

  $("closeCheckout")?.addEventListener("click", () => closeModal("checkoutModal"));
  $("closeCookieInfo")?.addEventListener("click", () => closeModal("cookieInfoModal"));
  $("closeReceipt")?.addEventListener("click", () => closeModal("receiptModal"));
  $("doneReceiptBtn")?.addEventListener("click", () => closeModal("receiptModal"));
  $("printReceiptBtn")?.addEventListener("click", () => window.print());

  const slotSelect = $("deliverySlot");
  const dateWrap = $("giftDateWrap");
  const dateInput = $("giftDeliveryDate");
  if (dateInput) dateInput.min = new Date().toISOString().split("T")[0];

  const syncSlotDate = () => {
    const isGift = slotSelect?.value === "Gift Surprise Window";
    if (dateWrap) dateWrap.hidden = !isGift;
    if (dateInput) dateInput.required = Boolean(isGift);
  };
  slotSelect?.addEventListener("change", syncSlotDate);
  syncSlotDate();

  const INDIA_LOCATIONS = {
    "Uttar Pradesh": ["Firozabad", "Agra", "Lucknow", "Noida", "Ghaziabad", "Kanpur", "Varanasi", "Mathura"],
    "Delhi": ["Central Delhi", "South Delhi", "North Delhi", "East Delhi", "West Delhi", "New Delhi"],
    "Maharashtra": ["Mumbai", "Mumbai Suburban", "Pune", "Thane", "Nagpur"],
    "Karnataka": ["Bengaluru Urban", "Mysuru", "Mangaluru"],
    "Haryana": ["Gurugram", "Faridabad", "Panipat"],
    "Rajasthan": ["Jaipur", "Udaipur", "Jodhpur"],
    "Gujarat": ["Ahmedabad", "Surat", "Vadodara"]
  };

  const addrState = $("addrState");
  const addrDistrict = $("addrDistrict");

  if (addrState && addrDistrict) {
    Object.keys(INDIA_LOCATIONS).forEach((st) => {
      const opt = document.createElement("option");
      opt.value = st;
      opt.textContent = st;
      addrState.appendChild(opt);
    });

    addrState.addEventListener("change", () => {
      const districts = INDIA_LOCATIONS[addrState.value] || [];
      addrDistrict.innerHTML = `<option value="">Select District</option>`;
      districts.forEach((dist) => {
        const opt = document.createElement("option");
        opt.value = dist;
        opt.textContent = dist;
        addrDistrict.appendChild(opt);
      });
      addrDistrict.disabled = districts.length === 0;
    });
  }

  $("checkoutForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const snapshotItems = cart.map((i) => ({ ...i }));
    const bill = computeBill();
    const slot = slotSelect?.value || "Today Evening (5–8 PM)";
    const giftDate = slot === "Gift Surprise Window" ? (dateInput?.value || "") : "";
    const order = {
      id: `CC-${Math.floor(100000 + Math.random() * 900000)}`,
      items: snapshotItems,
      slot,
      giftDate,
      total: bill.total
    };

    latestOrderSnapshot = order;
    localStorage.setItem(STORAGE_KEYS.lastBag, JSON.stringify(snapshotItems));

    const orders = JSON.parse(localStorage.getItem(STORAGE_KEYS.orders) || "[]");
    orders.unshift(order);
    localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders.slice(0, 10)));

    if ($("receiptBody")) {
      $("receiptBody").innerHTML = `
        <div class="bill-card__title">Order #${order.id}</div>
        ${snapshotItems.map((i) => `<div class="bill-row"><span>${i.name} × ${i.qty}</span><strong>${formatINR(i.price * i.qty)}</strong></div>`).join("")}
        <hr class="bill-divider">
        <div class="bill-row"><span>Slot</span><strong>${slot}${giftDate ? ` (${giftDate})` : ""}</strong></div>
        <div class="bill-row bill-row--total"><span>Paid (Demo)</span><strong>${formatINR(bill.total)}</strong></div>
      `;
    }
    cart = [];
    activePromo = "";
    if ($("promoInput")) $("promoInput").value = "";
    saveCartState();
    renderBillUI();
    syncRepeatOrderBtn();
    renderOrderHistory();

    closeModal("checkoutModal");
    openModal("receiptModal");
  });

  $("whatsappOrderBtn")?.addEventListener("click", () => {
    const orders = JSON.parse(localStorage.getItem(STORAGE_KEYS.orders) || "[]");
    const targetOrder = latestOrderSnapshot || orders[0];
    if (!targetOrder) return;
    window.open(`https://wa.me/?text=${buildWhatsappText(targetOrder)}`, "_blank", "noopener");
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeDrawer();
      ["checkoutModal", "cookieInfoModal", "receiptModal"].forEach(closeModal);
    }
  });

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cursor = $("customCursor");
  const progress = $("scrollProgress");

  window.addEventListener("scroll", () => {
    if (!progress) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
  }, { passive: true });

  if (cursor && window.matchMedia("(pointer: fine)").matches) {
    window.addEventListener("pointermove", (e) => {
      cursor.style.opacity = "1";
      cursor.style.left = `${e.clientX}px`;
      cursor.style.top = `${e.clientY}px`;
      cursor.classList.toggle("hover", Boolean(e.target.closest("button, a, .product-card")));
    }, { passive: true });
  }

  $("productGrid")?.addEventListener("pointermove", (e) => {
    if (prefersReduced) return;
    const card = e.target.closest(".product-card");
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    card.style.setProperty("--my", `${e.clientY - rect.top}px`);
  });

  const receiptModal = $("receiptModal");
  if (receiptModal && !prefersReduced) {
    new MutationObserver(() => {
      if (!receiptModal.classList.contains("active")) return;
      const colors = ["#f4b5d1", "#fff6ec", "#d98aa9", "#7c4636", "#f7d6e4"];
      const layer = document.createElement("div");
      layer.className = "crumb-burst-layer";
      for (let i = 0; i < 26; i += 1) {
        const dot = document.createElement("span");
        dot.className = "crumb-dot";
        dot.style.left = `${Math.random() * 100}%`;
        dot.style.background = colors[i % colors.length];
        dot.style.setProperty("--drift", `${(Math.random() - 0.5) * 150}px`);
        dot.style.setProperty("--spin", `${(Math.random() > 0.5 ? 1 : -1) * (180 + Math.random() * 300)}deg`);
        dot.style.setProperty("--dur", `${1.15 + Math.random() * 0.8}s`);
        layer.appendChild(dot);
      }
      document.body.appendChild(layer);
      setTimeout(() => layer.remove(), 2100);
    }).observe(receiptModal, { attributes: true, attributeFilter: ["class"] });
  }

  if (!prefersReduced && window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    const isMobile = window.innerWidth < 600;
    const fanOffset = isMobile ? 44 : 82;

    gsap.fromTo("#story", { "--oven-glow": 0.1 }, {
      "--oven-glow": 0.42,
      ease: "none",
      scrollTrigger: { trigger: "#story", start: "top 82%", end: "bottom 25%", scrub: 1.1 }
    });

    gsap.timeline({
      scrollTrigger: { trigger: "#storyFanDeck", start: "top 80%", end: "bottom 30%", scrub: 1.15 }
    })
      .to(".story-card--back-left", { x: -fanOffset, y: 18, rotate: -14, ease: "none" }, 0)
      .to(".story-card--back-right", { x: fanOffset, y: 18, rotate: 14, ease: "none" }, 0)
      .to(".story-card--front", { y: -10, scale: 1.03, ease: "none" }, 0);

    window.addEventListener("resize", () => ScrollTrigger.refresh(), { passive: true });
  }
}

initApp();

function initIntroOpener() {
  const opener = document.getElementById("introOpener");
  const openBtn = document.getElementById("openBakeryBtn");
  const particles = document.getElementById("openerParticles");
  if (!opener || !openBtn) return;

  const seenKey = "crumb_opener_seen_v3";
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduced || sessionStorage.getItem(seenKey) === "1") {
    opener.classList.add("is-hidden");
    return;
  }

  if (particles && !particles.children.length) {
    for (let i = 0; i < 28; i += 1) {
      const s = document.createElement("span");
      const size = 2 + Math.random() * 5;
      s.className = "opener-spark";
      s.style.width = `${size}px`;
      s.style.height = `${size}px`;
      s.style.left = `${Math.random() * 100}%`;
      s.style.top = `${Math.random() * 100}%`;
      s.style.setProperty("--dur", `${4.5 + Math.random() * 4.5}s`);
      s.style.setProperty("--delay", `${Math.random() * 4}s`);
      particles.appendChild(s);
    }
  }
  let opened = false;
  document.body.classList.add("opener-locked");

  openBtn.addEventListener("click", () => {
    if (opened) return;
    opened = true;
    sessionStorage.setItem(seenKey, "1");

    opener.classList.add("is-washing");

    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: "instant" });
      opener.classList.add("is-revealing");
      document.body.classList.remove("opener-locked");
    }, 680);

    setTimeout(() => {
      opener.classList.add("is-hidden");
    }, 1550);
  });
}
initIntroOpener();
