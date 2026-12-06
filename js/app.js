const INITIAL_ITEMS = [
  {
    id: 1,
    title: "Black Wireless Earbuds Case",
    category: "Electronics",
    description:
      "Matte black charging case found near the main computer laboratory entrance.",
    location: "CCIS Building, 1st Floor",
    date: "2026-11-18",
    photo: "uploads/black_earpod.jpg",
    status: "Found",
    claimedBy: "",
  },
  {
    id: 2,
    title: "Student ID & Lanyard",
    category: "ID / Documents",
    description:
      "University student ID with blue department lanyard turned in at the guard house.",
    location: "Main Campus Gate",
    date: "2026-11-20",
    photo: "uploads/Landyard.png",
    status: "Found",
    claimedBy: "",
  },
  {
    id: 3,
    title: "Insulated Stainless Tumbler",
    category: "Personal Item",
    description:
      "Navy blue 24oz insulated water bottle left on the study table.",
    location: "University Library",
    date: "2026-11-22",
    photo: "uploads/tumbler.jpg",
    status: "Found",
    claimedBy: "",
  },
  {
    id: 4,
    title: "Scientific Calculator",
    category: "Electronics",
    description: "Casio scientific calculator with protective slide cover.",
    location: "Room 204, Academic Building",
    date: "2026-11-24",
    photo: "uploads/calc.jpg",
    status: "Found",
    claimedBy: "",
  },
  {
    id: 5,
    title: "USB Flash Drive 64GB",
    category: "Electronics",
    description: "Silver metal USB drive attached to a small keychain ring.",
    location: "IT Laboratory 2",
    date: "2026-11-26",
    photo: "uploads/item_692fc98c5e602.jpg",
    status: "Claimed",
    claimedBy: "M. Santos",
  },
  {
    id: 6,
    title: "Folding Umbrella",
    category: "Accessories",
    description:
      "Dark green compact umbrella found beside the covered walkway bench.",
    location: "Covered Walkway",
    date: "2026-11-28",
    photo: "uploads/item_692fcb2dbdf33.jpg",
    status: "Lost",
    claimedBy: "",
  },
];

let items = JSON.parse(localStorage.getItem("lf_demo_items") || "null") || [
  ...INITIAL_ITEMS,
];
let isAdmin = localStorage.getItem("lf_demo_admin") === "true";

function saveItems() {
  localStorage.setItem("lf_demo_items", JSON.stringify(items));
}

function showToast(msg, isError = false) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.remove("hidden", "error");
  if (isError) toast.classList.add("error");
  setTimeout(() => toast.classList.add("hidden"), 3500);
}

/* Navigation Tabs */
const tabButtons = document.querySelectorAll(".tab-btn");
const views = document.querySelectorAll(".view-section");

function switchView(viewName) {
  tabButtons.forEach((btn) =>
    btn.classList.toggle("active", btn.dataset.view === viewName),
  );
  views.forEach((sec) =>
    sec.classList.toggle("hidden", sec.id !== `view-${viewName}`),
  );
  if (viewName === "claim") renderClaimOptions();
  if (viewName === "admin") renderAdmin();
}

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => switchView(btn.dataset.view));
});

/* Render Found Items */
function renderFoundItems() {
  const search = document
    .getElementById("search-input")
    .value.trim()
    .toLowerCase();
  const categorySelect = document.getElementById("category-filter");
  const selectedCat = categorySelect.value;

  const categories = [
    "All",
    ...new Set(
      items.filter((i) => i.status === "Found").map((i) => i.category),
    ),
  ];
  categorySelect.innerHTML = categories
    .map(
      (c) =>
        `<option value="${c}" ${c === selectedCat ? "selected" : ""}>${c === "All" ? "All Categories" : c}</option>`,
    )
    .join("");

  const found = items.filter((item) => {
    if (item.status !== "Found") return false;
    const matchesCat = selectedCat === "All" || item.category === selectedCat;
    const hay =
      `${item.title} ${item.category} ${item.location} ${item.description}`.toLowerCase();
    return matchesCat && (!search || hay.includes(search));
  });

  const grid = document.getElementById("found-grid");
  const empty = document.getElementById("found-empty");
  empty.classList.toggle("hidden", found.length > 0);

  grid.innerHTML = found
    .map(
      (it) => `
      <article class="item-card">
        ${it.photo ? `<img src="${it.photo}" alt="${it.title}" />` : ""}
        <div class="item-card-body">
          <div class="item-meta-top">
            <span class="pill">${it.category}</span>
            <span class="pill found">${it.status}</span>
          </div>
          <h3>${it.title}</h3>
          <p>${it.description}</p>
          <div class="item-details">
            <strong>Location:</strong> ${it.location}<br />
            <strong>Date Found:</strong> ${it.date}
          </div>
          <button type="button" class="btn btn-primary" onclick="quickClaim(${it.id})">Claim This Item</button>
        </div>
      </article>`,
    )
    .join("");
}

window.quickClaim = function (id) {
  switchView("claim");
  document.getElementById("claim-item-select").value = String(id);
};

document
  .getElementById("search-input")
  .addEventListener("input", renderFoundItems);
document
  .getElementById("category-filter")
  .addEventListener("change", renderFoundItems);

/* Report Found Form */
document.getElementById("report-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const fileInput = document.getElementById("report-photo");

  const addRecord = (photoUrl) => {
    const nextId = items.length ? Math.max(...items.map((i) => i.id)) + 1 : 1;
    items.unshift({
      id: nextId,
      title: fd.get("title").trim(),
      category: fd.get("category").trim() || "General",
      description: fd.get("description").trim() || "No description provided.",
      location: fd.get("location_found").trim() || "Campus Grounds",
      date: fd.get("date_found"),
      photo: photoUrl || "uploads/item_692fc01b18484.jpg",
      status: "Found",
      claimedBy: "",
    });
    saveItems();
    e.target.reset();
    renderFoundItems();
    switchView("found");
    showToast("Found item added to the tracking list.");
  };

  const file = fileInput.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = () => addRecord(reader.result);
    reader.readAsDataURL(file);
  } else {
    addRecord("");
  }
});

/* Claim Form */
function renderClaimOptions() {
  const select = document.getElementById("claim-item-select");
  const available = items.filter((i) => i.status === "Found");
  if (!available.length) {
    select.innerHTML = `<option value="">No unclaimed found items available</option>`;
    return;
  }
  select.innerHTML = available
    .map(
      (i) =>
        `<option value="${i.id}">${i.title} (${i.category} - ${i.location})</option>`,
    )
    .join("");
}

document.getElementById("claim-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const itemId = Number(fd.get("item_id"));
  const claimer = fd.get("claimer_name").trim();
  const target = items.find((i) => i.id === itemId);
  if (!target) {
    showToast("Please select a valid item to claim.", true);
    return;
  }
  target.status = "Claimed";
  target.claimedBy = claimer;
  saveItems();
  e.target.reset();
  renderFoundItems();
  switchView("found");
  showToast(
    "Claim submitted! Please coordinate with Campus Security for verification.",
  );
});

/* Admin View */
function renderAdmin() {
  document
    .getElementById("admin-login-box")
    .classList.toggle("hidden", isAdmin);
  document.getElementById("admin-panel").classList.toggle("hidden", !isAdmin);
  if (!isAdmin) return;

  const tbody = document.getElementById("admin-tbody");
  tbody.innerHTML = items
    .map(
      (it) => `
      <tr>
        <td><input type="checkbox" class="row-check" value="${it.id}" /></td>
        <td>${it.id}</td>
        <td>${it.photo ? `<img src="${it.photo}" alt="${it.title}" class="table-thumb" />` : "N/A"}</td>
        <td><strong>${it.title}</strong></td>
        <td>${it.category}</td>
        <td>${it.location}</td>
        <td>${it.date}</td>
        <td>
          <select class="input" onchange="updateStatus(${it.id}, this.value)">
            <option value="Found" ${it.status === "Found" ? "selected" : ""}>Found</option>
            <option value="Lost" ${it.status === "Lost" ? "selected" : ""}>Lost</option>
            <option value="Claimed" ${it.status === "Claimed" ? "selected" : ""}>Claimed</option>
          </select>
        </td>
        <td>${it.claimedBy || "-"}</td>
        <td><button type="button" class="btn btn-danger" onclick="deleteItem(${it.id})">Delete</button></td>
      </tr>`,
    )
    .join("");
}

window.updateStatus = function (id, status) {
  const item = items.find((i) => i.id === id);
  if (item) {
    item.status = status;
    saveItems();
    renderFoundItems();
    showToast(`Updated "${item.title}" status to ${status}.`);
  }
};

window.deleteItem = function (id) {
  items = items.filter((i) => i.id !== id);
  saveItems();
  renderFoundItems();
  renderAdmin();
  showToast("Item deleted.");
};

document.getElementById("login-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  if (fd.get("username") === "admin" && fd.get("password") === "admin123") {
    isAdmin = true;
    localStorage.setItem("lf_demo_admin", "true");
    renderAdmin();
    showToast("Logged in as admin.");
  } else {
    showToast("Invalid credentials. Try admin / admin123.", true);
  }
});

document.getElementById("logout-btn").addEventListener("click", () => {
  isAdmin = false;
  localStorage.removeItem("lf_demo_admin");
  renderAdmin();
});

document.getElementById("select-all").addEventListener("change", (e) => {
  document
    .querySelectorAll(".row-check")
    .forEach((cb) => (cb.checked = e.target.checked));
});

document.getElementById("bulk-delete-btn").addEventListener("click", () => {
  const ids = Array.from(document.querySelectorAll(".row-check:checked")).map(
    (cb) => Number(cb.value),
  );
  if (!ids.length) return;
  items = items.filter((i) => !ids.includes(i.id));
  saveItems();
  renderFoundItems();
  renderAdmin();
  showToast(`Deleted ${ids.length} selected item(s).`);
});

document.getElementById("add-lost-toggle").addEventListener("click", () => {
  document.getElementById("lost-form-drawer").classList.toggle("hidden");
});

document.getElementById("cancel-lost-btn").addEventListener("click", () => {
  document.getElementById("lost-form-drawer").classList.add("hidden");
});

document.getElementById("lost-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const nextId = items.length ? Math.max(...items.map((i) => i.id)) + 1 : 1;
  items.unshift({
    id: nextId,
    title: fd.get("title").trim(),
    category: fd.get("category").trim() || "General",
    description: fd.get("description").trim() || "Reported lost item.",
    location: fd.get("location_lost").trim() || "Campus",
    date: fd.get("date_lost"),
    photo: "uploads/item_692fcb2dbdf33.jpg",
    status: "Lost",
    claimedBy: "",
  });
  saveItems();
  e.target.reset();
  document.getElementById("lost-form-drawer").classList.add("hidden");
  renderAdmin();
  showToast("Lost item report added.");
});

renderFoundItems();
