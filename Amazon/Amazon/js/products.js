// ==========================================
// AMAZON CLONE - PRODUCTS.JS (FASTAPI VERSION)
// ==========================================
// Uses FastAPI endpoint from js/config.js (API_URL_PRODUCTS),
// which resolves the correct host automatically instead of a
// hardcoded 127.0.0.1 (which breaks on phones/tablets).
// Make sure js/config.js is loaded BEFORE this file.
// ==========================================

let products = [];


// ==========================================
// UPDATE CART COUNT
// ==========================================

function updateCartCount() {

    const cart = JSON.parse(localStorage.getItem("cart")) || [];

    const badge = document.querySelector(".cart-count");

    if (badge) {
        badge.textContent = cart.length;
    }

}


// ==========================================
// FETCH PRODUCTS FROM FASTAPI
// ==========================================

async function loadProducts() {

    const grid = document.getElementById("productGrid");

    try {

        const response = await apiFetch(API_URL_PRODUCTS);

        if (!response.ok) {
            throw new Error("Failed to fetch products");
        }

        products = await response.json();

        displayProducts(products);

    } catch (error) {

        console.error("API Error:", error);

        if (grid) {

            grid.innerHTML = `
                <p style="padding:40px;color:#555">
                    Unable to load products. Could not reach the API at
                    <code>${API_BASE_URL}</code>.
                    Make sure the FastAPI server is running and, if you're on a
                    phone, that this points to your computer's LAN IP
                    (not 127.0.0.1) with the backend started using
                    <code>--host 0.0.0.0</code>.
                </p>
            `;

        }

    }

}


// ==========================================
// DISPLAY PRODUCTS
// ==========================================

function displayProducts(items) {

    const grid = document.getElementById("productGrid");

    if (!grid) return;


    grid.innerHTML = "";


    if (items.length === 0) {

        grid.innerHTML = `
            <p id="emptyMsg" style="padding:40px;color:#555">
                No products found.
            </p>
        `;

        return;

    }


    items.forEach(product => {


        const card = document.createElement("div");

        card.className = "product-card";

        card.dataset.category = product.category || "";


        card.innerHTML = `

            <img src="${product.image || 'images/default.jpg'}"
                 alt="${product.name}">

            <h3>${product.name}</h3>

            <p class="price">$${product.price}</p>

            <button>
                Add To Cart
            </button>

        `;


        grid.appendChild(card);


    });


    attachCartEvents();

    attachProductDetails();

}



// ==========================================
// CATEGORY FILTER + SEARCH
// ==========================================

function filterProducts() {


    const params = new URLSearchParams(window.location.search);


    const category = params.get("category");

    const search = params.get("search");


    const title = document.querySelector(".products-header h2");


    let filtered = [...products];


    if (category) {


        if (title) {

            title.textContent =
                category.charAt(0).toUpperCase() +
                category.slice(1);

        }


        if (category === "deals") {

            filtered = filtered.filter(product =>
                Number(product.price) <= 100
            );

        }

        else {

            filtered = filtered.filter(product =>
                product.category === category
            );

        }

    }



    if (search) {


        if (title) {

            title.textContent =
                `Results for "${search}"`;

        }


        const searchBox =
            document.querySelector(".search-box input");


        if (searchBox) {

            searchBox.value = search;

        }


        filtered = filtered.filter(product =>
            product.name
                .toLowerCase()
                .includes(search.toLowerCase())
        );


    }


    displayProducts(filtered);


}


// ==========================================
// LIVE SEARCH
// ==========================================

function setupSearch() {


    const searchInput =
        document.querySelector(".search-box input");


    if (!searchInput) return;



    searchInput.addEventListener("keyup", function () {


        const value =
            this.value.toLowerCase();



        const filtered =
            products.filter(product =>
                product.name
                .toLowerCase()
                .includes(value)
            );


        displayProducts(filtered);


    });


}



// ==========================================
// SORT PRODUCTS
// ==========================================

function setupSorting() {


    const sortSelect =
        document.getElementById("sortProducts");


    if (!sortSelect) return;



    sortSelect.addEventListener("change", function () {


        let sorted = [...products];


        if (this.value === "Price Low to High") {


            sorted.sort((a,b)=>
                Number(a.price) - Number(b.price)
            );


        }



        if (this.value === "Price High to Low") {


            sorted.sort((a,b)=>
                Number(b.price) - Number(a.price)
            );


        }


        displayProducts(sorted);


    });


}



// ==========================================
// ADD TO CART
// ==========================================

function attachCartEvents() {


    document
    .querySelectorAll(".product-card button")
    .forEach(button => {


        button.addEventListener("click", function () {


            const card =
                this.closest(".product-card");


            const product = {


                name:
                card.querySelector("h3").innerText,


                price:
                card.querySelector(".price").innerText,


                image:
                card.querySelector("img").src,


                quantity:1


            };



            let cart =
                JSON.parse(localStorage.getItem("cart")) || [];



            cart.push(product);



            localStorage.setItem(
                "cart",
                JSON.stringify(cart)
            );



            updateCartCount();



            this.innerText = "Added ✓";

            this.style.background="#28a745";

            this.style.color="#fff";



            setTimeout(()=>{


                this.innerText="Add To Cart";

                this.style.background="";

                this.style.color="";


            },1500);



        });


    });


}



// ==========================================
// PRODUCT DETAILS
// ==========================================

function attachProductDetails() {


    document
    .querySelectorAll(".product-card img, .product-card h3")
    .forEach(item=>{


        item.style.cursor="pointer";


        item.addEventListener("click",()=>{


            window.location.href =
            "product.html";


        });


    });


}



// ==========================================
// BACK TO TOP
// ==========================================

function setupBackTop(){


    const topBtn =
    document.querySelector(".back-top");


    if(topBtn){


        topBtn.addEventListener("click",()=>{


            window.scrollTo({

                top:0,

                behavior:"smooth"

            });


        });


    }


}



// ==========================================
// INITIALIZE
// ==========================================

document.addEventListener("DOMContentLoaded",()=>{


    updateCartCount();


    loadProducts()
    .then(()=>{

        filterProducts();

    });


    setupSearch();

    setupSorting();

    setupBackTop();


});