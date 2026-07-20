/* ==========================================
   AMAZON CLONE - APP.JS
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    loadCartCount();

    setupSearch();

    setupBackToTop();

    setupAddToCart();

    animateCards();

    setupCategoryCards();

});


/* ==========================================
   CATEGORY CARDS (HOME PAGE)
========================================== */

function setupCategoryCards(){

    const cards = document.querySelectorAll(".category-card");

    cards.forEach(card=>{

        card.style.cursor = "pointer";

        card.addEventListener("click", ()=>{

            const category = card.dataset.category;

            window.location.href = "products.html?category=" + encodeURIComponent(category);

        });

    });

}


/* ==========================================
   SEARCH
========================================== */

function setupSearch(){

    const searchInput = document.querySelector(".search-box input");
    const searchBtn = document.querySelector(".search-box button");

    if(!searchInput || !searchBtn) return;

    function search(){

        const value = searchInput.value.trim();

        if(value===""){
            alert("Please enter a product name.");
            return;
        }

        window.location.href =
        "products.html?search=" +
        encodeURIComponent(value);

    }

    searchBtn.addEventListener("click", search);

    searchInput.addEventListener("keypress",(e)=>{

        if(e.key==="Enter"){
            search();
        }

    });

}


/* ==========================================
   CART
========================================== */

function loadCartCount(){

    const cart = JSON.parse(localStorage.getItem("cart")) || [];

    document.querySelectorAll(".cart-count").forEach(item=>{

        item.textContent = cart.length;

    });

}


function setupAddToCart(){

    const buttons = document.querySelectorAll(".product-card button");

    buttons.forEach(button=>{

        button.addEventListener("click",()=>{

            const card = button.closest(".product-card");

            const product = {

                title:card.querySelector("h3").innerText,

                price:card.querySelector(".price").innerText,

                image:card.querySelector("img").src

            };

            let cart = JSON.parse(localStorage.getItem("cart")) || [];

            cart.push(product);

            localStorage.setItem("cart",JSON.stringify(cart));

            loadCartCount();

            button.innerText = "Added ✓";

            button.style.background="#28a745";
            button.style.color="#fff";

            setTimeout(()=>{

                button.innerText="Add To Cart";

                button.style.background="#FFD814";
                button.style.color="#111";

            },1200);

        });

    });

}


/* ==========================================
   BACK TO TOP
========================================== */

function setupBackToTop(){

    const btn=document.querySelector(".back-top");

    if(!btn) return;

    btn.addEventListener("click",()=>{

        window.scrollTo({

            top:0,

            behavior:"smooth"

        });

    });

}


/* ==========================================
   CARD ANIMATION
========================================== */

function animateCards(){

    const cards=document.querySelectorAll(".product-card,.category-card");

    const observer=new IntersectionObserver((entries)=>{

        entries.forEach(entry=>{

            if(entry.isIntersecting){

                entry.target.style.opacity="1";

                entry.target.style.transform="translateY(0)";

            }

        });

    },{

        threshold:.2

    });

    cards.forEach(card=>{

        card.style.opacity="0";

        card.style.transform="translateY(40px)";

        card.style.transition=".6s";

        observer.observe(card);

    });

}


/* ==========================================
   NEWSLETTER
========================================== */

const newsletter=document.querySelector(".newsletter form");

if(newsletter){

newsletter.addEventListener("submit",(e)=>{

e.preventDefault();

const email=newsletter.querySelector("input").value;

if(email===""){

alert("Please enter your email.");

return;

}

alert("Thank you for subscribing!");

newsletter.reset();

});

}


/* ==========================================
   DEMO DATA
========================================== */

if(localStorage.getItem("cart")==null){

localStorage.setItem("cart","[]");

}