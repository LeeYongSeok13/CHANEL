window.demoShop = (() => {
    const root = new URL("../", document.currentScript.src);
    const key = "chanel.demoShop.v1";
    const signedIn = () => sessionStorage.getItem("isDemoLoggedIn") === "true";
    const read = () => JSON.parse(sessionStorage.getItem(key) || '{"favorite":{},"cart":{}}');

    function refresh() {
        const favorites = signedIn() ? read().favorite : {};
        document.querySelectorAll('[data-shop-action="favorite"]').forEach(button => {
            button.setAttribute("aria-pressed", String(Boolean(favorites[button.dataset.productId])));
        });
    }

    document.addEventListener("click", event => {
        const button = event.target.closest("[data-shop-action], .favorite_btn, .cart_btn");
        if (!button) return;
        if (!signedIn()) {
            event.preventDefault();
            window.alert("데모 로그인 후 이용할 수 있습니다.");
            headerReady.then(() => document.querySelector(".login_btn")?.click());
            return;
        }
        const action = button.dataset.shopAction;
        if (!action) return;
        const id = button.dataset.productId;
        const state = read();
        let message;
        if (action === "remove") {
            delete state.cart[id];
            message = "상품을 삭제했습니다.";
        } else if (action === "decrease") {
            if (state.cart[id] <= 1) return;
            state.cart[id] -= 1;
            message = "수량을 줄였습니다. 현재 " + state.cart[id] + "개";
        } else if (action === "favorite") {
            if (state.favorite[id]) {
                delete state.favorite[id];
                message = "즐겨찾기에서 삭제했습니다.";
            } else {
                state.favorite[id] = true;
                message = "즐겨찾기에 저장했습니다.";
            }
        } else if (action === "cart" || action === "increase") {
            state.cart[id] = (state.cart[id] || 0) + 1;
            const change = action === "cart" ? "장바구니에 담았습니다." : "수량을 늘렸습니다.";
            message = change + " 현재 " + state.cart[id] + "개";
        } else {
            return;
        }
        sessionStorage.setItem(key, JSON.stringify(state));
        const showAlert = action === "cart" || action === "favorite";
        const feedback = document.querySelector(".shop-feedback");
        if (feedback) feedback.textContent = showAlert ? "" : message;
        refresh();
        document.dispatchEvent(new Event("demo-shop-change"));
        if (showAlert) window.alert(message);
    });

    document.addEventListener("demo-session-change", () => {
        const feedback = document.querySelector(".shop-feedback");
        if (feedback) feedback.textContent = "";
        refresh();
    });
    window.addEventListener("pageshow", refresh);
    return { refresh, signedIn, read };
})();
