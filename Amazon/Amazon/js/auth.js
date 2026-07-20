// ==========================================
// AMAZON CLONE AUTHENTICATION (SUPABASE)
// ==========================================
// Requires js/config.js (and the Supabase JS SDK) to be loaded
// before this file. Signup/login now go through Supabase Auth,
// so users actually show up in your Supabase project under
// Authentication > Users.
// ==========================================

// ---------- SIGNUP ----------

const signupForm = document.getElementById("signupForm");

if (signupForm) {

    signupForm.addEventListener("submit", async function (e) {

        e.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim().toLowerCase();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        if (password !== confirmPassword) {
            alert("Passwords do not match!");
            return;
        }

        if (!supabaseClient) {
            alert("Supabase is not configured correctly. Check the console for details.");
            return;
        }

        const { data, error } = await supabaseClient.auth.signUp({
            email,
            password,
            options: {
                data: { name }
            }
        });

        if (error) {
            alert("Signup failed: " + error.message);
            return;
        }

        // If your Supabase project has "Confirm email" enabled, there's
        // no session yet until the user clicks the confirmation link.
        if (!data.session) {
            alert("Account created! Check your email to confirm before logging in.");
            window.location.href = "login.html";
            return;
        }

        alert("Account created successfully!");
        window.location.href = "index.html";

    });

}

// ---------- LOGIN ----------

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", async function (e) {

        e.preventDefault();

        const email = document.getElementById("email").value.trim().toLowerCase();
        const password = document.getElementById("password").value;

        if (!supabaseClient) {
            alert("Supabase is not configured correctly. Check the console for details.");
            return;
        }

        const { data, error } = await supabaseClient.auth.signInWithPassword({
            email,
            password
        });

        if (error) {
            alert("Invalid email or password.");
            return;
        }

        alert("Login Successful!");
        window.location.href = "index.html";

    });

}

// ---------- LOGOUT ----------

async function logout() {

    if (supabaseClient) {
        await supabaseClient.auth.signOut();
    }

    window.location.href = "login.html";

}

// ---------- CHECK LOGIN ----------

async function checkLogin() {

    if (!supabaseClient) return false;

    const { data } = await supabaseClient.auth.getSession();
    return !!data.session;

}

// ---------- GET CURRENT USER ----------
// Returns { id, email, name, accessToken } or null

async function getCurrentUser() {

    if (!supabaseClient) return null;

    const { data } = await supabaseClient.auth.getSession();

    if (!data.session) return null;

    const user = data.session.user;

    return {
        id: user.id,
        email: user.email,
        name: (user.user_metadata && user.user_metadata.name) || user.email,
        accessToken: data.session.access_token
    };

}

// ---------- UPDATE NAVBAR ----------

document.addEventListener("DOMContentLoaded", async () => {

    const currentUser = await getCurrentUser();

    const accountLinks = document.querySelectorAll(".nav-links a");

    if (currentUser && accountLinks.length > 0) {

        accountLinks[0].innerHTML = `
            <small>Hello,</small>
            <span>${currentUser.name}</span>
        `;

    }

});
