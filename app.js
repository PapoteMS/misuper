
const categories = {
    bebida: { label: "🥤 Bebida" },
    fruta: { label: "🍎 Fruta" },
    verdura: { label: "🥦 Verdura" },
    lacteo: { label: "🥛 Lácteo" },
    carne: { label: "🥩 Carne" },
    panaderia: { label: "🍞 Panadería" },
    limpieza: { label: "🧽 Limpieza" },
    despensa: { label: "🥫 Despensa" },
    otro: { label: "📦 Otro" }
};

const productForm = document.getElementById("productForm");
const productInput = document.getElementById("productInput");
const categoryInput = document.getElementById("categoryInput");
const productList = document.getElementById("productList");
const filters = document.getElementById("filters");
const emptyMessage = document.getElementById("emptyMessage");

const pendingCount = document.getElementById("pendingCount");
const boughtCount = document.getElementById("boughtCount");
const totalCount = document.getElementById("totalCount");

const clearBought = document.getElementById("clearBought");

let products = JSON.parse(
    localStorage.getItem("miSuperProducts") || "[]"
);

let currentFilter = "todos";

// Save products in the browser
function saveProducts() {
    localStorage.setItem(
        "miSuperProducts",
        JSON.stringify(products)
    );
}

// Add product
productForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = productInput.value.trim();
    const category = categoryInput.value;

    if (!name) return;

    const product = {
        id: crypto.randomUUID(),
        name: name,
        category: category,
        bought: false
    };

    products.push(product);

    saveProducts();
    renderProducts();

    productInput.value = "";
    productInput.focus();
});

// Render products and update counters
function renderProducts() {

    productList.innerHTML = "";

    const filteredProducts = products.filter(product => {
        return currentFilter === "todos" ||
               product.category === currentFilter;
    });

    filteredProducts.forEach(product => {

        const item = document.createElement("div");

        item.className = "product-item";
        if (product.bought) {
            item.classList.add("bought");
        }

        // Checkbox
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "product-check";
        checkbox.checked = product.bought;
        checkbox.setAttribute(
            "aria-label",
            `Marcar ${product.name} como comprado`
        );

        checkbox.addEventListener("change", () => {
            product.bought = checkbox.checked;
            saveProducts();
            renderProducts();
        });

        // Product information
        const info = document.createElement("div");
        info.className = "product-info";

        const name = document.createElement("div");
        name.className = "product-name";
        name.textContent = product.name;

        const tag = document.createElement("span");
        tag.className = `category-tag tag-${product.category}`;
        tag.textContent = categories[product.category]?.label || "📦 Otro";

        info.appendChild(name);
        info.appendChild(tag);

        // Delete button
        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-button";
        deleteButton.textContent = "×";
        deleteButton.setAttribute(
            "aria-label",
            `Eliminar ${product.name}`
        );

        deleteButton.addEventListener("click", () => {
            products = products.filter(p => p.id !== product.id);
            saveProducts();
            renderProducts();
        });

        item.appendChild(checkbox);
        item.appendChild(info);
        item.appendChild(deleteButton);

        productList.appendChild(item);
    });

    // Counters
    const bought = products.filter(p => p.bought).length;
    const pending = products.length - bought;

    pendingCount.textContent = pending;
    boughtCount.textContent = bought;
    totalCount.textContent = products.length;

    // Empty state
    emptyMessage.style.display =
        filteredProducts.length === 0 ? "block" : "none";

    if (products.length === 0) {
        emptyMessage.querySelector("h3").textContent =
            "Tu lista está vacía";
        emptyMessage.querySelector("p").textContent =
            "Agrega tu primer producto para comenzar.";
    } else if (filteredProducts.length === 0) {
        emptyMessage.querySelector("h3").textContent =
            "No hay productos en esta categoría";
        emptyMessage.querySelector("p").textContent =
            "Prueba con otro filtro o agrega un producto.";
    }
}

// Category filters
filters.addEventListener("click", function(event) {

    const button = event.target.closest(".filter");

    if (!button) return;

    currentFilter = button.dataset.filter;

    document.querySelectorAll(".filter").forEach(filter => {
        filter.classList.remove("active");
    });

    button.classList.add("active");

    renderProducts();
});

// Clear purchased products
clearBought.addEventListener("click", function() {

    products = products.filter(product => !product.bought);

    saveProducts();
    renderProducts();
});

// Initial rendering
renderProducts();
