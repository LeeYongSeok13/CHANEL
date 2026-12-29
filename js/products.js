const productParams = new URLSearchParams(location.search);
const productQuery = (productParams.get("q") || "").trim();

function renderCategoryNavigation() {
    const panel = document.querySelector(".category-panel");
    const links = document.getElementById("category-links");
    const toggle = panel.querySelector(".category-toggle");
    toggle.addEventListener("click", () => {
        toggle.setAttribute("aria-expanded", String(toggle.getAttribute("aria-expanded") !== "true"));
    });
    const title = document.querySelector(".products-toolbar h1");
    const params = productParams;

    function markCurrent(link, label) {
        const target = new URL(link.href).searchParams;
        const matches = ["group", "category", "subcategory"].every(
            key => target.get(key) === params.get(key)
        );
        if (matches) {
            link.setAttribute("aria-current", "page");
            if (!productQuery) {
                title.textContent = label;
                document.title = label;
            }
        }
        return matches;
    }

    const items = Array.from(document.querySelectorAll("#main_navigation .nav_item"));
    const category = params.get("category");
    const groupName = params.get("group");
    const activeItem = items.find(item => {
        const parent = new URL(item.querySelector(":scope > a").href).searchParams;
        if (groupName) return parent.get("group") === groupName;
        return category && Array.from(item.querySelectorAll("a")).some(
            link => new URL(link.href).searchParams.get("category") === category
        );
    });

    if (activeItem) {
        const parent = activeItem.querySelector(":scope > a");
        panel.querySelector("h2").textContent = parent.textContent;
        toggle.textContent = parent.textContent + " 카테고리 선택";
        const overview = parent.cloneNode(true);
        overview.textContent += " 전체";
        markCurrent(overview, parent.textContent);
        links.append(overview);
        for (const group of activeItem.querySelectorAll(".submenu_group")) {
            const section = document.createElement("section");
            const label = group.querySelector("h2").textContent.trim();
            const heading = document.createElement("h3");
            heading.textContent = label;
            section.append(heading);
            for (const source of group.querySelectorAll("li a")) {
                if (source.href === parent.href) continue;
                const link = source.cloneNode(true);
                const isOverview = link.textContent.trim() === "전체 보기";
                if (isOverview) link.textContent = label + " 전체";
                const pageTitle = isOverview ? label : label + " · " + link.textContent;
                markCurrent(link, pageTitle);
                section.append(link);
            }
            links.append(section);
        }
    } else {
        for (const item of items) {
            links.append(item.querySelector(":scope > a").cloneNode(true));
        }
    }
    panel.hidden = false;
}

if (document.getElementById("main_navigation")) {
    renderCategoryNavigation();
} else {
    document.addEventListener("site-header-ready", renderCategoryNavigation, { once: true });
}

async function renderProducts() {
    const productList = document.getElementById("product-list");
    if (productQuery) {
        const title = `“${productQuery}” 검색 결과`;
        document.querySelector(".products-toolbar h1").textContent = title;
        document.title = title;
    }

    try {
        const response = await fetch("../data/product.json");

        if (!response.ok) {
            throw new Error(`상품 데이터 요청 실패 (${response.status})`);
        }

        const products = await response.json();
        const params = productParams;
        const group = params.get("group");
        const category = params.get("category");
        const subcategory = params.get("subcategory");

        const query = productQuery.normalize().toLowerCase();
        const visibleProducts = products.filter((product) => {
            if (query && !product.name.normalize().toLowerCase().includes(query)) {
                return false;
            }
            if (group && product.group !== group) {
                return false;
            }

            if (category && product.category !== category) {
                return false;
            }
    
            if (!subcategory) return true;
            const shape = product.subcategory.toLowerCase();
            if (product.eyewearType) {
                return [shape, product.eyewearType, product.eyewearType + "-" + shape]
                    .includes(subcategory.toLowerCase());
            }
            return shape === subcategory.toLowerCase();
        })

        const sortSelect = document.getElementById("product-sort");
        if (!visibleProducts.length) {
            const message = document.createElement("li");
            message.className = "products-empty";
            message.textContent = productQuery ? "검색한 상품이 없습니다." : "상품이 없습니다.";
            productList.replaceChildren(message);
            sortSelect.disabled = true;
            return;
        }

        function displayProducts() {
            const sortedProducts = [...visibleProducts];

            switch (sortSelect.value) {
                case "price-asc":
                    sortedProducts.sort((a, b) => a.price - b.price);
                    break;
                
                case "price-desc":
                    sortedProducts.sort((a, b) => b.price - a.price);
                    break;

                case "name":
                    sortedProducts.sort((a, b) => a.name.localeCompare(b.name, "ko", {numeric: true}));
                    break;
            }

            productList.replaceChildren();

            for (const product of sortedProducts) {
                const item = document.createElement("li");
                item.className = "product-card";

                const firstImage = product.images[0];
                const photo = document.createElement("span");
                photo.className = "product-photo";
                photo.textContent = "이미지 준비 중";
                if (firstImage) {
                    const image = document.createElement("img");
                    image.alt = firstImage.alt;
                    image.addEventListener("error", () => { photo.textContent = "이미지 준비 중"; });
                    image.src = firstImage.src.replace("./images/", "../images/");
                    photo.replaceChildren(image);
                }

                const name =document.createElement("h2");
                name.textContent = product.name;

                const price = document.createElement("p");
                price.textContent = `${product.price.toLocaleString("ko-KR")}원`;

                const link = document.createElement("a");
                link.href = `./product-detail.html?id=${encodeURIComponent(product.id)}`;
                link.className = "product-link";

                link.append(photo, name, price);

                function createAction(className, label, iconFile) {
                    const button = document.createElement("button");
                    button.type = "button";
                    button.className = `product-action ${className}`;
                    button.setAttribute("aria-label", `${product.name} ${label}`);

                    const icon = document.createElement("img");
                    icon.src = `../images/icons/${iconFile}`;
                    icon.alt = "";
                    icon.width = 20;
                    icon.height = 20;

                    button.append(icon);
                    return button;
                }

                const favorite = createAction(
                    "product-favorite", "즐겨찾기", "heart.svg"
                );
                favorite.setAttribute("aria-pressed", "false");

                const bag = createAction(
                    "product-bag", "장바구니에 담기", "shopping-bag.svg"
                );
                favorite.dataset.shopAction = "favorite";
                bag.dataset.shopAction = "cart";
                favorite.dataset.productId = bag.dataset.productId = product.id;

                item.append(link, favorite, bag);
                productList.append(item);
            }
            window.demoShop.refresh();
        }

        displayProducts();
        sortSelect.addEventListener("change", displayProducts);
    } catch (error) {
        productList.textContent = "상품 목록을 불러올 수 없습니다.";
        console.error(error);
    }
}

renderProducts();
