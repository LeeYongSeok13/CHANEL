const catalogParams = new URLSearchParams(location.search);
const category = catalogParams.get("category");
const subcategory = catalogParams.get("subcategory")?.toLowerCase();
const fashion = catalogParams.get("group") === "fashion";
const query = (catalogParams.get("q") || "").trim().toLowerCase();
const fashionCategories = ["clothing", "handbag", "shoes"];
const labels = {
  clothing: "의류", handbag: "핸드백", shoes: "슈즈", jewelry: "주얼리", watch: "워치",
  outer: "아우터", top: "탑", dress: "드레스", skirt: "스커트", pants: "팬츠",
  flapbag: "플랩백", shoppingbag: "쇼핑백", maryjane: "메리제인 슈즈", mule: "뮬",
  slingback: "슬링백", pumps: "펌프스 슈즈", ring: "링", necklace: "네크리스",
  bracelet: "브레이슬릿", j12: "J12", premiere: "프리미에르", boyfriend: "보이프렌드", codecoco: "Code Coco"
};
const grid = document.querySelector("#product_grid");
const sort = document.querySelector("#products_sort");
const empty = document.querySelector("#products_empty");
const priceFormat = new Intl.NumberFormat("ko-KR");

function matchesProduct(product) {
  if (fashion && !fashionCategories.includes(product.category)) return false;
  if (category && category !== product.category) return false;
  if (subcategory && subcategory !== product.subcategory.toLowerCase()) return false;
  const terms = [product.name, product.id, product.description, product.category, product.subcategory,
    labels[product.category], labels[product.subcategory], fashionCategories.includes(product.category) ? "패션" : ""];
  return terms.join(" ").toLowerCase().includes(query);
}

function productCard(product) {
  const card = document.createElement("article");
  const image = document.createElement("img");
  image.alt = product.images[0].alt;
  image.loading = "lazy";
  image.addEventListener("error", () => {
    const placeholder = document.createElement("div");
    placeholder.className = "product_image_placeholder";
    placeholder.textContent = "이미지 준비 중";
    image.replaceWith(placeholder);
  }, { once: true });
  image.src = new URL("../" + product.images[0].src, location.href);
  const name = document.createElement("h2");
  name.textContent = product.name;
  const price = document.createElement("p");
  price.textContent = priceFormat.format(product.price) + "원";
  card.append(image, name, price);
  return card;
}

async function loadProducts() {
  const title = query ? "검색 결과" : labels[subcategory] || labels[category] || (fashion ? "패션" : "컬렉션");
  document.querySelector("#products_title").textContent = title;
  document.querySelector("#breadcrumb_category").textContent = title;
  try {
    const response = await fetch("../data/product.json");
    if (!response.ok) throw new Error("상품 목록 요청 실패");
    const products = (await response.json()).filter(matchesProduct);
    function render() {
      const ordered = [...products];
      if (sort.value === "name") ordered.sort((a, b) => a.name.localeCompare(b.name, "ko"));
      grid.replaceChildren(...ordered.map(productCard));
    }
    render();
    document.querySelector("#products_count").textContent = "상품 " + products.length + "개";
    empty.hidden = products.length > 0;
    sort.addEventListener("change", render);
  } catch (error) {
    empty.textContent = "상품을 불러올 수 없습니다.";
    empty.hidden = false;
    console.error(error);
  }
}

loadProducts();
