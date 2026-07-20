// ==========================================
// PRODUCT DETAILS PAGE
// ==========================================

// Thumbnail Image Gallery
const mainImage = document.getElementById("mainImage");
const thumbnails = document.querySelectorAll(".small-images img");

thumbnails.forEach(image => {

    image.addEventListener("click", () => {

        mainImage.src = image.src;

        thumbnails.forEach(img => {
            img.style.border = "2px solid #ddd";
        });

        image.style.border = "2px solid #ff9900";

    });

});

// ==========================================
// CART COUNT
// ==========================================

function updateCartCount(){

    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    const badge = document.querySelector(".cart-count");

    if(badge){
        badge.textContent = cart.length;
    }

}

updateCartCount();

// ==========================================
// ADD TO CART
// ==========================================

const addCartBtn = document.querySelector(".cart-btn-big");

if(addCartBtn){

    addCartBtn.addEventListener("click",()=>{

        const product = {

            id:1,
            name:document.querySelector(".product-info h1").innerText,
            price:document.querySelector(".price").innerText,
            image:mainImage.src,
            quantity:parseInt(document.querySelector(".quantity select").value)

        };

        let cart = JSON.parse(localStorage.getItem("cart")) || [];

        cart.push(product);

        localStorage.setItem("cart",JSON.stringify(cart));

        updateCartCount();

        addCartBtn.innerText="Added ✓";

        addCartBtn.style.background="#28a745";
        addCartBtn.style.color="#fff";

        setTimeout(()=>{

            addCartBtn.innerText="Add to Cart";

            addCartBtn.style.background="#FFD814";
            addCartBtn.style.color="#111";

        },1500);

    });

}

// ==========================================
// BUY NOW
// ==========================================

const buyBtn=document.querySelector(".buy-btn");

if(buyBtn){

buyBtn.addEventListener("click",()=>{

    alert("Proceeding to Checkout...");

    window.location.href="cart.html";

});

}

// ==========================================
// RELATED PRODUCTS
// ==========================================

const relatedProducts=[

{
    name:"Gaming Mouse",
    price:49,
    image:"images/product7.jpg"
},

{
    name:"Bluetooth Speaker",
    price:59,
    image:"images/product4.jpg"
},

{
    name:"Smart Watch",
    price:149,
    image:"images/product3.jpg"
},

{
    name:"Mechanical Keyboard",
    price:79,
    image:"images/product6.jpg"
}

];

const grid=document.querySelector(".related .product-grid");

if(grid){

relatedProducts.forEach(product=>{

grid.innerHTML+=`

<div class="product-card">

<img src="${product.image}" alt="${product.name}">

<div class="product-card-content">

<h3>${product.name}</h3>

<div class="rating">★★★★★</div>

<div class="price">$${product.price}</div>

<button>Add To Cart</button>

</div>

</div>

`;

});

}

// ==========================================
// BACK TO TOP
// ==========================================

const topBtn=document.querySelector(".back-top");

if(topBtn){

topBtn.addEventListener("click",()=>{

window.scrollTo({

top:0,

behavior:"smooth"

});

});

}