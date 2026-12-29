async function renderProductDetail() {
    const status = document.querySelector("#detail-status");
    const id = new URLSearchParams(location.search).get("id");
    try {
        if (!id) {
            status.textContent = "상품을 찾을 수 없습니다.";
            return;
        }
        const response = await fetch("../data/product.json");
        if (!response.ok) throw new Error("상품 데이터 요청 실패");
        const products = await response.json();
        const product = products.find(item => item.id === id);
        if (!product) {
            status.textContent = "상품을 찾을 수 없습니다.";
            return;
        }
        document.title = product.name + " | CHANEL";
        document.querySelector("#detail-name").textContent = product.name;
        document.querySelector("#detail-price").textContent = product.price.toLocaleString("ko-KR") + "원";
        document.querySelector("#detail-description").textContent = product.description;
        document.querySelector(".detail-back").href = "./product.html?category=" + encodeURIComponent(product.category);

        const photo = document.querySelector("#detail-photo");
        const missing = document.querySelector("#detail-photo-missing");
        photo.addEventListener("error", () => {
            photo.hidden = true;
            missing.hidden = false;
        });
        const thumbnails = document.querySelector("#detail-thumbnails");
        const buttons = product.images.map((image, index) => {
            const button = document.createElement("button");
            button.type = "button";
            button.setAttribute("aria-label", product.name + " 사진 " + (index + 1));
            const preview = document.createElement("img");
            preview.addEventListener("error", () => { button.hidden = true; });
            preview.src = new URL("../" + image.src, document.baseURI).href;
            preview.alt = "";
            button.append(preview);
            button.addEventListener("click", () => selectImage(index));
            thumbnails.append(button);
            return button;
        });
        function selectImage(index) {
            photo.hidden = false;
            missing.hidden = true;
            photo.src = buttons[index].firstElementChild.src;
            photo.alt = product.images[index].alt;
            buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
        }
        if (buttons.length) {
            selectImage(0);
        } else {
            photo.hidden = true;
            missing.hidden = false;
        }
        thumbnails.hidden = buttons.length < 2;
        document.querySelectorAll("[data-shop-action]").forEach(button => button.dataset.productId = id);
        window.demoShop.refresh();
        status.hidden = true;
        document.querySelector(".detail-layout").hidden = false;
    } catch (error) {
        status.textContent = "상품 정보를 불러올 수 없습니다.";
        console.error(error);
    }
}

renderProductDetail();
