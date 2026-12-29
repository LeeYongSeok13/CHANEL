(() => {
    const { signedIn, read } = window.demoShop;
    const page = document.querySelector(".saved-page");
    const view = page.dataset.view;
    const cart = view === "cart";
    const state = page.querySelector("#saved-state");
    const stateLink = state.querySelector("a");
    const content = page.querySelector(".saved-content");
    const countTitle = page.querySelector(".saved-count");
    const list = page.querySelector(".saved-list");
    const money = value => value.toLocaleString("ko-KR") + "원";
    let catalog;
    let failed = false;

    function element(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text) node.textContent = text;
        return node;
    }

    function action(product, type, text, label) {
        const button = element("button", "action-" + type, text);
        button.type = "button";
        button.dataset.shopAction = type;
        button.dataset.productId = product.id;
        button.setAttribute("aria-label", product.name + " " + label);
        return button;
    }

    function productRow(product, quantity) {
        const row = element("li", "saved-item");
        const detail = "product-detail.html?id=" + encodeURIComponent(product.id);
        const photo = element("a", "saved-photo");
        photo.href = detail;
        photo.setAttribute("aria-label", product.name + " 상세 보기");
        photo.textContent = "이미지 준비 중";
        if (product.images.length) {
            const img = element("img");
            img.alt = "";
            img.loading = "lazy";
            img.addEventListener("error", () => photo.replaceChildren("이미지 준비 중"));
            img.src = "../" + product.images[0].src;
            photo.replaceChildren(img);
        }
        const info = element("div", "saved-info");
        const name = element("a", "saved-name", product.name);
        name.href = detail;
        info.append(element("p", "saved-category", product.category), name,
            element("p", "saved-price", money(product.price)));
        const controls = element("div", "saved-controls");
        if (cart) {
            const stepper = element("div", "saved-stepper");
            const minus = action(product, "decrease", "−", "수량 줄이기");
            minus.disabled = quantity <= 1;
            stepper.append(minus, element("span", "", String(quantity)), action(product, "increase", "+", "수량 늘리기"));
            controls.append(stepper, action(product, "remove", "삭제", "삭제"));
        } else {
            controls.append(action(product, "cart", "장바구니에 담기", "장바구니에 담기"),
                action(product, "favorite", "삭제", "즐겨찾기에서 삭제"));
        }
        info.append(controls);
        row.append(photo, info);
        if (cart) row.append(element("strong", "row-total", money(quantity * product.price)));
        return row;
    }

    function showState(title, label, href) {
        content.hidden = true;
        list.replaceChildren();
        state.hidden = false;
        state.querySelector("h2").textContent = title;
        stateLink.textContent = label;
        stateLink.href = href;
        stateLink.hidden = !label;
    }

    function render() {
        if (!signedIn()) {
            showState("로그인 후 확인할 수 있습니다.", "데모 로그인", "#auth_panel");
            return;
        }
        if (!catalog) {
            showState(failed ? "상품을 불러오지 못했습니다." : "상품을 불러오는 중입니다.",
                failed ? "다시 시도" : "", location.href);
            return;
        }
        const entries = read()[view];
        const products = catalog.filter(product => entries[product.id]);
        const focused = list.contains(document.activeElement) ? document.activeElement.dataset : null;
        if (!products.length) {
            showState(cart ? "장바구니가 비어 있습니다." : "아직 즐겨찾기한 상품이 없습니다.",
                "상품 둘러보기", "product.html");
            if (focused) stateLink.focus();
            return;
        }
        state.hidden = true;
        content.hidden = false;
        countTitle.textContent = (cart ? "담은 상품 " : "저장한 상품 ") + products.length;
        list.replaceChildren(...products.map(product => productRow(product, entries[product.id])));
        if (cart) {
            page.querySelector("#unit-count").textContent = products.reduce((sum, p) => sum + entries[p.id], 0) + "개";
            page.querySelector("#cart-total").textContent = money(products.reduce((sum, p) => sum + entries[p.id] * p.price, 0));
        }
        if (focused) {
            const buttons = Array.from(list.querySelectorAll("button:enabled"));
            const next = buttons.find(b => b.dataset.productId === focused.productId && b.dataset.shopAction === focused.shopAction)
                || buttons.find(b => b.dataset.productId === focused.productId);
            (next || countTitle).focus();
        }
    }

    stateLink.addEventListener("click", event => {
        if (signedIn()) return;
        event.preventDefault();
        headerReady.then(() => document.querySelector(".login_btn")?.click());
    });
    document.addEventListener("demo-session-change", render);
    document.addEventListener("demo-shop-change", render);
    window.addEventListener("pageshow", render);
    render();
    fetch("../data/product.json")
        .then(response => {
            if (!response.ok) throw new Error("상품 데이터 요청 실패");
            return response.json();
        })
        .then(products => { catalog = products; })
        .catch(() => { failed = true; })
        .finally(render);
})();
