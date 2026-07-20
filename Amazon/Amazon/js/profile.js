// ==========================================
// PROFILE PAGE (SUPABASE + FASTAPI)
// ==========================================
// Requires js/config.js and js/auth.js to be loaded before this file.

const nameInput = document.getElementById("profileName");
const emailInput = document.getElementById("profileEmail");
const phoneInput = document.getElementById("profilePhone");
const addressInput = document.getElementById("profileAddress");
const saveBtn = document.getElementById("saveProfile");
const logoutBtn = document.getElementById("logoutBtn");

let currentUser = null;

// ==========================================
// LOAD PROFILE
// ==========================================

async function loadProfile() {

    currentUser = await getCurrentUser();

    if (!currentUser) {
        alert("Please login first.");
        window.location.href = "login.html";
        return;
    }

    try {

        const response = await apiFetch("/api/profile", {
            headers: {
                "Authorization": `Bearer ${currentUser.accessToken}`
            }
        });

        if (!response.ok) {
            throw new Error("Failed to load profile");
        }

        const profile = await response.json();

        nameInput.value = profile.name || "";
        emailInput.value = profile.email || "";
        phoneInput.value = profile.phone || "";
        addressInput.value = profile.address || "";

    } catch (error) {

        console.error("Profile load error:", error);
        alert("Could not load profile from the server. Make sure the FastAPI backend is running.");

        // fall back to at least showing what we know from the session
        nameInput.value = currentUser.name || "";
        emailInput.value = currentUser.email || "";

    }

}

// ==========================================
// SAVE PROFILE
// ==========================================

if (saveBtn) {

    saveBtn.addEventListener("click", async () => {

        if (!currentUser) return;

        try {

            const response = await apiFetch("/api/profile", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${currentUser.accessToken}`
                },
                body: JSON.stringify({
                    name: nameInput.value.trim(),
                    phone: phoneInput.value.trim(),
                    address: addressInput.value.trim()
                })
            });

            if (!response.ok) {
                throw new Error("Failed to update profile");
            }

            alert("Profile Updated Successfully!");

        } catch (error) {

            console.error("Profile save error:", error);
            alert("Could not save profile. Make sure the FastAPI backend is running and reachable.");

        }

    });

}

// ==========================================
// LOGOUT
// ==========================================

if (logoutBtn) {

    logoutBtn.addEventListener("click", () => {

        if (confirm("Are you sure you want to logout?")) {
            logout();
        }

    });

}

// ==========================================
// CART COUNT
// ==========================================

const cart = JSON.parse(localStorage.getItem("cart")) || [];

const badge = document.querySelector(".cart-count");

if (badge) {

    badge.textContent = cart.length;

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
// INIT
// ==========================================

document.addEventListener("DOMContentLoaded", loadProfile);
