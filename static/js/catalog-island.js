import { h } from "./dom.js";
const rootNode = document.getElementById("catalog-island");
const unique = (items) => Array.from(new Set(items.filter(Boolean)));

function initialFilters() {
  const source = rootNode?.dataset.initialQuery || window.location.search.replace(/^\?/, "");
  const params = new URLSearchParams(source);
  return {
    q: params.get("q") || "",
    category: params.get("category") || "",
    brand: params.getAll("brand"),
    color: params.getAll("color"),
    memory: params.getAll("memory"),
    price_min: params.get("price_min") || "",
    price_max: params.get("price_max") || "",
    in_stock: params.get("in_stock") === "1",
    sort: params.get("sort") || "featured",
    page: 1,
  };
}

function buildParams(filters, options = {}) {
  const params = new URLSearchParams();
  ["q", "category", "price_min", "price_max"].forEach((key) => {
    if (filters[key]) params.set(key, filters[key]);
  });
  if (filters.sort && filters.sort !== "featured") params.set("sort", filters.sort);
  ["brand", "color", "memory"].forEach((key) => {
    filters[key].forEach((value) => params.append(key, value));
  });
  if (filters.in_stock) params.set("in_stock", "1");
  if (options.includePage && filters.page && filters.page > 1) params.set("page", String(filters.page));
  return params;
}

function CheckGroup({ title, name, items, selected, onToggle }) {
  if (!items.length) return null;
  return h(
    "div",
    { className: "filter-group choice-filter" },
    h("strong", null, title),
    h(
      "div",
      { className: "filter-options" },
      items.map((item) =>
        h(
          "label",
          { className: "check-row", key: item },
          h("input", {
            type: "checkbox",
            checked: selected.includes(item),
            onChange: () => onToggle(name, item),
          }),
          h("span", null, item),
        ),
      ),
    ),
  );
}

function ProductCard({ product }) {
  const visibleAttrs = Object.entries(product.attributes || {})
    .filter(([key]) => !["URL", "Источник", "Раздел"].includes(key))
    .slice(0, 2);
  const note = product.name.includes("iPhone 17e")
    ? "Имеет недостаток в виде невозможности предустановки RuStore"
    : visibleAttrs.length
      ? visibleAttrs.map(([key, value]) => `${key}: ${value}`).join(" · ")
      : product.in_stock
        ? "Доступно к заказу"
        : "Скоро в продаже";

  return h(
    "article",
    { className: `product-card${product.in_stock ? "" : " is-soon"}` },
    h(
      "a",
      { className: "product-image", href: product.url },
      h("img", { src: product.image, alt: product.name, loading: "lazy", decoding: "async" }),
    ),
    h(
      "div",
      { className: "product-body" },
      h("a", { className: "product-title", href: product.url }, product.name),
      h("p", { className: "product-meta" }, `${product.brand} · ${product.category}`),
      h("p", { className: "product-note" }, note),
      h(
        "div",
        { className: "price-row" },
        h("strong", null, `от ${product.price_display} ₽`),
        product.old_price ? h("span", null, `${product.old_price_display} ₽`) : null,
        product.in_stock
          ? h(
              "button",
              {
                className: "card-cart-button",
                type: "button",
                "data-add-to-cart": product.id,
                "aria-label": "Добавить в корзину",
              },
              "+",
            )
          : h("span", { className: "soon-sale-pill" }, "Скоро в продаже"),
      ),
    ),
  );
}

const filters = initialFilters();
let products = [];
let meta = {categories: [], brands: [], colors: [], memories: []};
let pagination = {};
let request;
let observer;
let timer;
let loading = false;
let loadingMore = false;

function setField(name, value) {
  filters[name] = value;
  filters.page = 1;
  request?.abort();
  observer?.disconnect();
  clearTimeout(timer);
  timer = setTimeout(() => load(1), 220);
}

function toggleArray(name, value) {
  const list = filters[name];
  setField(name, list.includes(value) ? list.filter(item => item !== value) : [...list, value]);
}

async function load(page) {
  request?.abort();
  const controller = new AbortController();
  request = controller;
  const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(15000)]);
  const query = buildParams(filters);
  const params = buildParams({...filters, page}, {includePage:true});
  loading = page === 1;
  loadingMore = !loading;
  try {
    const [result, facets] = await Promise.all([
      window.Shop.apiFetch("/api/products/?" + params, {signal}),
      page === 1 ? window.Shop.apiFetch("/api/catalog-meta/?" + query, {signal}) : null,
    ]);
    if (controller.signal.aborted) return;
    if (facets) meta = facets;
    products = page === 1 ? result.products : products.concat(result.products);
    pagination = result.pagination;
    filters.page = page;
    history.replaceState({}, "", location.pathname + (query.size ? "?" + query : ""));
    loading = loadingMore = false;
    render();
  } catch (error) {
    if (controller.signal.aborted) return;
    loading = loadingMore = false;
    window.Shop.toast(error.message);
    rootNode.querySelector("[data-retry]")?.remove();
    rootNode.append(h("button", {"data-retry":"", onClick: () => load(page)}, "Повторить запрос"));
  }
}

function render() {
  const inputs = [...rootNode.querySelectorAll("input, select")];
  const index = inputs.indexOf(document.activeElement);
  const offset = rootNode.querySelector(".filters-panel")?.scrollTop || 0;
  rootNode.replaceChildren(catalogLayout());
  rootNode.querySelectorAll("input, select")[index]?.focus({preventScroll:true});
  rootNode.querySelector(".filters-panel").scrollTop = offset;
  observer?.disconnect();
  const more = rootNode.querySelector("[data-more]");
  if (more && "IntersectionObserver" in window) {
    observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting) && !loadingMore) more.click();
    });
    observer.observe(more);
  }
}

function catalogLayout() {
  const priceBounds = {min:meta.price_min, max:meta.price_max};
  const sortLabels = {
    featured: "Начиная с популярных",
    price_asc: "Цена по возрастанию",
    price_desc: "Цена по убыванию",
    newest: "Сначала новые",
  };

  const loadedCount = products.length;
  const totalCount = pagination.total || loadedCount;

  return h(
    "div",
    { className: "catalog-layout" },
      h(
        "aside",
        { className: "filters-panel" },
        h(
          "div",
          { className: "filters-head" },
        h("h2", null, "Фильтры"),
      ),
      h(
        "div",
        { className: "filter-group" },
        h(
          "label",
          null,
          h("span", null, "Категория"),
          h(
            "select",
            { value: filters.category, onChange: (event) => setField("category", event.target.value) },
            h("option", { value: "" }, "Все категории"),
            meta.categories.map((category) => h("option", { value: category.slug, key: category.slug }, category.name)),
          ),
        ),
      ),
      h(CheckGroup, {
        title: "Бренд",
        name: "brand",
        items: unique(meta.brands || []),
        selected: filters.brand,
        onToggle: toggleArray,
      }),
      h(
        "div",
        { className: "filter-group" },
        h("strong", null, "Цена"),
        h(
          "div",
          { className: "price-fields" },
          h("input", {
            inputMode: "numeric",
            placeholder: priceBounds.min ? `от ${priceBounds.min}` : "от",
            value: filters.price_min,
            onChange: (event) => setField("price_min", event.target.value.replace(/\D/g, "")),
          }),
          h("input", {
            inputMode: "numeric",
            placeholder: priceBounds.max ? `до ${priceBounds.max}` : "до",
            value: filters.price_max,
            onChange: (event) => setField("price_max", event.target.value.replace(/\D/g, "")),
          }),
        ),
      ),
      h(CheckGroup, {
        title: "Цвет",
        name: "color",
        items: unique(meta.colors || []),
        selected: filters.color,
        onToggle: toggleArray,
      }),
      h(CheckGroup, {
        title: "Объем встроенной памяти",
        name: "memory",
        items: unique(meta.memories || []),
        selected: filters.memory,
        onToggle: toggleArray,
      }),
      h(
        "div",
        { className: "filter-group availability-group" },
        h(
          "label",
          { className: "check-row" },
          h("input", {
            type: "checkbox",
            checked: filters.in_stock,
            onChange: (event) => setField("in_stock", event.target.checked),
          }),
          h("span", null, "Доступные к заказу"),
        ),
      ),
    ),
    h(
      "section",
      { className: "catalog-results" },
      h(
        "div",
        { className: "products-head" },
        h(
          "div",
          null,
          h("h2", null, loading ? "Загрузка" : sortLabels[filters.sort] || "Начиная с популярных"),
          h("p", null, loading ? "Обновляем витрину" : `Показано ${loadedCount} из ${totalCount} товаров`),
        ),
        h(
          "select",
          { className: "sort-select", value: filters.sort, onChange: (event) => setField("sort", event.target.value) },
          h("option", { value: "featured" }, "Сначала популярные"),
          h("option", { value: "price_asc" }, "Цена по возрастанию"),
          h("option", { value: "price_desc" }, "Цена по убыванию"),
          h("option", { value: "newest" }, "Сначала новые"),
        ),
      ),
      !products.length
          ? h("div", { className: "empty-state" }, h("h3", null, "Ничего не найдено"), h("p", null, "Попробуйте убрать часть фильтров."))
          : h(
              "div",
              null,
              h(
                "div",
                { className: `product-grid${loading && !loadingMore ? " is-loading" : ""}` },
                products.map((product) => h(ProductCard, { product, key: product.id })),
              ),
              pagination.has_next ? h("button", {"data-more":"", onClick: () => { if (!loadingMore) load(pagination.next_page || filters.page + 1); }}, "Показать ещё") : null,
            ),
    ),
  );
}

if (rootNode) load(1);
