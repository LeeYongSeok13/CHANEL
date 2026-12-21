window.demoShop = (() => {
    const root = new URL("../", document.currentScript.src);
    const key = "chanel.demoShop.v1";
    let view = "cart";
    let catalog;
    const signedIn = () => sessionStorage.getItem("isDemoLoggedIn") === "true";
    const read = () => JSON.parse(sessionStorage.getItem(key) || '{"favorite":{},"cart":{}}');

    function refresh() {
        const favorites = signedIn() ? read().favorite : {};
        document.querySelectorAll('[data-shop-action="favorite"]').forEach(button => {
            button.setAttribute("aria-pressed", String(Boolean(favorites[button.dataset.productId])));
        });
    }

    function renderPanel() {
        const list = document.querySelector("#shop-items");
        const summary = document.querySelector("#shop-summary");
        list.replaceChildren();
        const entries = read()[view];
        let total = 0;
        for (const product of catalog) {
            const count = entries[product.id];
            if (!count) continue;
            const row = document.createElement("li");
            const link = document.createElement("a");
            link.href = new URL("pages/product-detail.html?id=" + encodeURIComponent(product.id), root);
            link.textContent = product.name;
            const remove = document.createElement("button");
            remove.type = "button";
            remove.textContent = "삭제";
            remove.setAttribute("aria-label", product.name + " 삭제");
            remove.dataset.shopAction = "remove";
            remove.dataset.productId = product.id;
            row.append(link);
            if (view === "cart") {
                const quantity = document.createElement("span");
                quantity.textContent = count + "개";
                row.append(quantity);
                total += count * product.price;
            }
            row.append(remove);
            list.append(row);
        }
        if (!list.childElementCount) {
            summary.textContent = view === "cart" ? "장바구니가 비어 있습니다." : "즐겨찾기한 상품이 없습니다.";
        } else {
            summary.textContent = view === "cart" ? "합계 " + total.toLocaleString("ko-KR") + "원" : "";
        }
    }

    async function openPanel(type) {
        view = type;
        const panel = document.querySelector("#shop-panel");
        document.querySelector("#shop-title").textContent = type === "cart" ? "장바구니" : "즐겨찾기";
        document.querySelector("#shop-items").replaceChildren();
        const summary = document.querySelector("#shop-summary");
        summary.textContent = "상품을 불러오는 중입니다.";
        panel.showModal();
        try {
            if (!catalog) {
                const response = await fetch(new URL("data/product.json", root));
                if (!response.ok) throw new Error("상품 데이터 요청 실패");
                catalog = await response.json();
            }
            if (panel.open && signedIn()) renderPanel();
        } catch {
            summary.textContent = "상품 목록을 불러올 수 없습니다.";
        }
    }

    document.addEventListener("click", event => {
        const button = event.target.closest("[data-shop-action], .favorite_btn, .cart_btn");
        if (!button) return;
        if (!signedIn()) {
            window.alert("데모 로그인 후 이용할 수 있습니다.");
            return;
        }
        const action = button.dataset.shopAction;
        if (!action) {
            openPanel(button.matches(".cart_btn") ? "cart" : "favorite");
            return;
        }
        const id = button.dataset.productId;
        const state = read();
        let message;
        if (action === "remove") {
            delete state[view][id];
            message = "상품을 삭제했습니다.";
        } else if (action === "favorite") {
            if (state.favorite[id]) {
                delete state.favorite[id];
                message = "즐겨찾기에서 삭제했습니다.";
            } else {
                state.favorite[id] = true;
                message = "즐겨찾기에 저장했습니다.";
            }
        } else {
            state.cart[id] = (state.cart[id] || 0) + 1;
            message = "장바구니에 담았습니다. 현재 " + state.cart[id] + "개";
        }
        sessionStorage.setItem(key, JSON.stringify(state));
        const feedback = document.querySelector(".shop-feedback");
        if (feedback) feedback.textContent = message;
        refresh();
        if (action === "remove") renderPanel();
    });

    document.addEventListener("demo-session-change", () => {
        const feedback = document.querySelector(".shop-feedback");
        if (feedback) feedback.textContent = "";
        refresh();
    });
    window.addEventListener("pageshow", refresh);
    return { refresh };
})();
