async function renderProducts() {
    const productList = document.getElementById("product-list");

    try {
        const response = await fetch("../data/product.json");

        if (!response.ok) {
            throw new Error(`상품 데이터 요청 실패 (${response.status})`);
        }

        const products = await response.json();
        const params = new URLSearchParams(window.location.search);
        const group = params.get("group");
        const category = params.get("category");
        const subcategory = params.get("subcategory");

        const visibleProducts = products.filter((product) => {
            if (group && product.group !== group) {
                return false;
            }

            if (category && product.category !== category) {
                return false;
            }
    
            if (subcategory && product.subcategory !== subcategory) {
                return false;
            }

            return true;
        })

        const sortSelect = document.getElementById("product-sort");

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
                const image = document.createElement("img");
                image.src = firstImage.src.replace("./images/", "../images/");
                image.alt = firstImage.alt;

                const name =document.createElement("h2");
                name.textContent = product.name;

                const price = document.createElement("p");
                price.textContent = `${product.price.toLocaleString("ko-KR")}원`;

                const link = document.createElement("a");
                link.href = `./product-detail.html?id=${encodeURIComponent(product.id)}`;
                link.className = "product-link";

                link.append(image, name, price);
                item.append(link);
                productList.append(item);
            }
        }

        displayProducts();
        sortSelect.addEventListener("change", displayProducts);
    } catch (error) {
        productList.textContent = "상품 목록을 불러올 수 없습니다.";
        console.error(error);
    }
}

renderProducts();
