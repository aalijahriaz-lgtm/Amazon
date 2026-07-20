// ==========================================
// AMAZON CLONE - CART.JS
// ==========================================

let cart = JSON.parse(localStorage.getItem("cart")) || [];

const cartContainer = document.getElementById("cartContainer");
const subtotal = document.getElementById("subtotal");
const tax = document.getElementById("tax");
const total = document.getElementById("total");
const cartCount = document.querySelector(".cart-count");

// ==========================================
// UPDATE CART COUNT
// ==========================================

function updateCartCount() {

    if (cartCount) {
        cartCount.textContent = cart.length;
    }

}

// ==========================================
// DISPLAY CART
// ==========================================

function displayCart() {

    if (cart.length === 0) {

        cartContainer.innerHTML = `

        <div class="empty-cart">

            <i class="fas fa-shopping-cart"></i>

            <h2>Your Cart is Empty</h2>

            <p>Add products to start shopping.</p>

            <a href="products.html">Continue Shopping</a>

        </div>

        `;

        subtotal.textContent = "$0.00";
        tax.textContent = "$0.00";
        total.textContent = "$0.00";

        updateCartCount();

        return;
    }

    cartContainer.innerHTML = "";

    let subtotalValue = 0;

    cart.forEach((item, index) => {

        const quantity = item.quantity || 1;

        const price = parseFloat(
            item.price.toString().replace("$", "")
        );

        subtotalValue += price * quantity;

        cartContainer.innerHTML += `

        <div class="cart-item">

            <img src="${item.image}" alt="${item.name}">

            <div class="item-details">

                <h3>${item.name}</h3>

                <p>Premium Quality Product</p>

                <div class="item-price">$${price.toFixed(2)}</div>

                <div class="quantity-control">

                    <button onclick="changeQuantity(${index},-1)">-</button>

                    <span>${quantity}</span>

                    <button onclick="changeQuantity(${index},1)">+</button>

                </div>

                <button class="remove-btn"
                    onclick="removeItem(${index})">

                    Remove

                </button>

            </div>

        </div>

        `;

    });

    const taxValue = subtotalValue * 0.10;
    const shipping = 15;

    subtotal.textContent = "$" + subtotalValue.toFixed(2);
    tax.textContent = "$" + taxValue.toFixed(2);
    total.textContent =
        "$" + (subtotalValue + taxValue + shipping).toFixed(2);

    updateCartCount();

}

// ==========================================
// CHANGE QUANTITY
// ==========================================

function changeQuantity(index, value) {

    if (!cart[index].quantity) {

        cart[index].quantity = 1;

    }

    cart[index].quantity += value;

    if (cart[index].quantity <= 0) {

        cart[index].quantity = 1;

    }

    localStorage.setItem("cart", JSON.stringify(cart));

    displayCart();

}

// ==========================================
// REMOVE ITEM
// ==========================================

function removeItem(index) {

    if (confirm("Remove this product from cart?")) {

        cart.splice(index, 1);

        localStorage.setItem("cart", JSON.stringify(cart));

        displayCart();

    }

}

// ==========================================
// APPLY COUPON
// ==========================================

const applyBtn = document.querySelector(".apply-btn");

if (applyBtn) {

    applyBtn.addEventListener("click", () => {

        const coupon =
            document.querySelector(".coupon").value.trim();

        if (coupon === "SAVE10") {

            alert("Coupon Applied! You saved 10%.");

        } else if (coupon === "") {

            alert("Enter a coupon code.");

        } else {

            alert("Invalid Coupon.");

        }

    });

}

// ==========================================
// CHECKOUT
// ==========================================

const checkoutBtn = document.querySelector(".checkout-btn");

if (checkoutBtn) {

    checkoutBtn.addEventListener("click", () => {

        if (cart.length === 0) {

            alert("Your cart is empty.");

            return;

        }

        alert("Checkout page coming soon!");

    });

}

// ==========================================
// BACK TO TOP
// ==========================================

const topBtn = document.querySelector(".back-top");

if (topBtn) {

    topBtn.addEventListener("click", () => {

        window.scrollTo({

            top: 0,

            behavior: "smooth"

        });

    });

}

// ==========================================
// INITIALIZE
// ==========================================

displayCart();