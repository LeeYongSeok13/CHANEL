async function renderProductDetail() {
    const detail = document.getElementById("product-detail");
    const id = new URLSearchParams(window.location.search).get("id");

    if (!id) {
        detail.textContent = "상품을 찾을 수 없습니다.";
        return;
    }

    try {
        const response = await fetch("../data/product.json");
        if (!response.ok) {
            throw new Error(`상품 데이터 요청 실패 (${response.status})`);
        }

        const products = await response.json();
        const product = products.find((item) => item.id === id);

        if (!product) {
            detail.textContent = "상품을 찾을 수 없습니다.";
            return;
        }

        document.title = `${product.name} | CHANEL`;

        const name = document.createElement("h1");
        name.textContent = product.name;

        const image = document.createElement("img");
        const firstImage = product.images[0];
        image.src = firstImage.src.replace("./images/", "../images/");
        image.alt = firstImage.alt;

        const price = document.createElement("p");
        price.textContent = `${product.price.toLocaleString("ko-KR")}원`;

        const description = document.createElement("p");
        description.textContent = product.description;

        detail.append(name, image, price, description);
    } catch (error) {
        detail.textContent = "상품 정보를 불러올 수 없습니다.";
        console.error(error);
    }
}

renderProductDetail();