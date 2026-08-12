// =========================================================
// SECUREVAULT - FRONTEND JAVASCRIPT
// =========================================================


// =========================================================
// ELEMENTS
// =========================================================

const authPage =
    document.getElementById("authPage");

const dashboard =
    document.getElementById("dashboard");

const authCard =
    document.querySelector(".auth-card");


// =========================================================
// AUTH CARD FLIP
// =========================================================

function flipToRegister() {

    authCard.classList.add("flipped");

    clearMessages();
}


function flipToLogin() {

    authCard.classList.remove("flipped");

    clearMessages();
}


function clearMessages() {

    const loginMessage =
        document.getElementById("loginMessage");

    const registerMessage =
        document.getElementById("registerMessage");

    if (loginMessage) {
        loginMessage.textContent = "";
    }

    if (registerMessage) {
        registerMessage.textContent = "";
    }
}


// =========================================================
// PASSWORD VISIBILITY
// =========================================================

function togglePassword(inputId, button) {

    const input =
        document.getElementById(inputId);

    if (!input) {
        return;
    }

    if (input.type === "password") {

        input.type = "text";

        button.textContent = "🙈";

    } else {

        input.type = "password";

        button.textContent = "👁";
    }
}


// =========================================================
// PASSWORD STRENGTH
// =========================================================

const registerPassword =
    document.getElementById(
        "registerPassword"
    );


if (registerPassword) {

    registerPassword.addEventListener(
        "input",
        updatePasswordStrength
    );
}


function updatePasswordStrength() {

    if (!registerPassword) {
        return;
    }

    const password =
        registerPassword.value;

    const strengthText =
        document.getElementById(
            "strengthText"
        );

    const strengthFill =
        document.getElementById(
            "strengthFill"
        );

    const suggestions =
        document.getElementById(
            "strengthSuggestions"
        );


    if (!password) {

        strengthText.textContent = "—";

        strengthText.className = "";

        strengthFill.style.width = "0%";

        strengthFill.style.background =
            "transparent";

        suggestions.textContent =
            "Enter a password to check its strength.";

        return;
    }


    let score = 0;

    let tips = [];


    // Length

    if (password.length >= 8) {

        score += 20;

    } else {

        tips.push(
            "Use at least 8 characters."
        );
    }


    if (password.length >= 12) {

        score += 15;

    } else if (password.length >= 8) {

        tips.push(
            "Try using 12+ characters."
        );
    }


    if (password.length >= 16) {

        score += 10;
    }


    // Lowercase

    if (/[a-z]/.test(password)) {

        score += 15;

    } else {

        tips.push(
            "Add lowercase letters."
        );
    }


    // Uppercase

    if (/[A-Z]/.test(password)) {

        score += 15;

    } else {

        tips.push(
            "Add uppercase letters."
        );
    }


    // Numbers

    if (/[0-9]/.test(password)) {

        score += 12;

    } else {

        tips.push(
            "Add numbers."
        );
    }


    // Symbols

    if (/[^A-Za-z0-9]/.test(password)) {

        score += 13;

    } else {

        tips.push(
            "Add symbols."
        );
    }


    let strength;
    let percentage;
    let className;


    if (score < 40) {

        strength = "Weak";

        percentage = 25;

        className = "strength-weak";

    } else if (score < 60) {

        strength = "Fair";

        percentage = 50;

        className = "strength-fair";

    } else if (score < 80) {

        strength = "Strong";

        percentage = 75;

        className = "strength-strong";

    } else {

        strength = "Very Strong";

        percentage = 100;

        className =
            "strength-very-strong";
    }


    strengthText.textContent =
        strength;

    strengthText.className =
        className;


    strengthFill.style.width =
        percentage + "%";


    if (strength === "Weak") {

        strengthFill.style.background =
            "#ef4444";

    } else if (strength === "Fair") {

        strengthFill.style.background =
            "#f59e0b";

    } else if (strength === "Strong") {

        strengthFill.style.background =
            "#22c55e";

    } else {

        strengthFill.style.background =
            "#06b6d4";
    }


    if (tips.length > 0) {

        suggestions.innerHTML =
            "💡 " +
            tips.slice(0, 2).join(" ");

    } else {

        suggestions.innerHTML =
            "✓ Excellent password composition!";
    }
}


// =========================================================
// SUGGEST PASSWORD
// =========================================================

function suggestPassword() {

    const lowercase =
        "abcdefghijklmnopqrstuvwxyz";

    const uppercase =
        "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

    const numbers =
        "0123456789";

    const symbols =
        "!@#$%^&*()-_=+[]{}";

    const all =
        lowercase +
        uppercase +
        numbers +
        symbols;


    let password = "";


    // Get custom name / word

    const customWordInput =
        document.getElementById(
            "customWord"
        );

    const customWord =
        customWordInput
            ? customWordInput.value.trim()
            : "";


    // Guarantee all categories

    password +=
        randomCharacter(lowercase);

    password +=
        randomCharacter(uppercase);

    password +=
        randomCharacter(numbers);

    password +=
        randomCharacter(symbols);


    // Add user's name / word

    if (customWord) {

        const cleanWord =
            customWord.replace(
                /[^a-zA-Z0-9]/g,
                ""
            );

        password += cleanWord;
    }


    // Add random characters

    while (password.length < 16) {

        password +=
            randomCharacter(all);
    }


    // Maximum 32 characters

    if (password.length > 32) {

        password =
            password.substring(
                0,
                32
            );
    }


    // Shuffle

    password =
        shuffleString(password);


    // Put password into register field

    if (registerPassword) {

        registerPassword.value =
            password;

        updatePasswordStrength();
    }


    showToast(
        "✨ Strong password suggested!"
    );
}


// =========================================================
// RANDOM CHARACTER
// =========================================================

function randomCharacter(characters) {

    const index =
        Math.floor(
            Math.random() *
            characters.length
        );

    return characters[index];
}


// =========================================================
// SHUFFLE
// =========================================================

function shuffleString(text) {

    const array =
        text.split("");


    for (
        let i = array.length - 1;
        i > 0;
        i--
    ) {

        const j =
            Math.floor(
                Math.random() *
                (i + 1)
            );


        [
            array[i],
            array[j]
        ] =
        [
            array[j],
            array[i]
        ];
    }


    return array.join("");
}


// =========================================================
// REGISTER
// =========================================================

const registerForm =
    document.getElementById(
        "registerForm"
    );


if (registerForm) {

    registerForm.addEventListener(
        "submit",
        async function(event) {

            event.preventDefault();


            const username =
                document
                    .getElementById(
                        "registerUsername"
                    )
                    .value
                    .trim();


            const email =
                document
                    .getElementById(
                        "registerEmail"
                    )
                    .value
                    .trim();


            const password =
                document
                    .getElementById(
                        "registerPassword"
                    )
                    .value;


            const message =
                document.getElementById(
                    "registerMessage"
                );


            if (password.length < 8) {

                message.textContent =
                    "Password must contain at least 8 characters.";

                message.className =
                    "message error";

                return;
            }


            message.textContent =
                "Creating account...";


            try {

                const response =
                    await fetch(
                        "/register",
                        {

                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body: JSON.stringify({

                                username,
                                email,
                                password

                            })
                        }
                    );


                const data =
                    await response.json();


                if (data.success) {

                    message.textContent =
                        "✓ Account created successfully!";

                    message.className =
                        "message success";


                    registerForm.reset();

                    updatePasswordStrength();


                    setTimeout(
                        flipToLogin,
                        1000
                    );


                } else {

                    message.textContent =
                        data.message;

                    message.className =
                        "message error";
                }


            } catch (error) {

                console.error(error);

                message.textContent =
                    "Server connection failed.";

                message.className =
                    "message error";
            }
        }
    );
}


// =========================================================
// LOGIN
// =========================================================

const loginForm =
    document.getElementById(
        "loginForm"
    );


if (loginForm) {

    loginForm.addEventListener(
        "submit",
        async function(event) {

            event.preventDefault();


            const username =
                document
                    .getElementById(
                        "loginUsername"
                    )
                    .value
                    .trim();


            const password =
                document
                    .getElementById(
                        "loginPassword"
                    )
                    .value;


            const message =
                document.getElementById(
                    "loginMessage"
                );


            message.textContent =
                "Logging in...";


            try {

                const response =
                    await fetch(
                        "/login",
                        {

                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body: JSON.stringify({

                                username,
                                password

                            })
                        }
                    );


                const data =
                    await response.json();


                if (data.success) {

                    message.textContent =
                        "✓ Login successful!";

                    message.className =
                        "message success";


                    showDashboard(
                        data.username
                    );


                } else {

                    message.textContent =
                        data.message;

                    message.className =
                        "message error";
                }


            } catch (error) {

                console.error(error);

                message.textContent =
                    "Server connection failed.";

                message.className =
                    "message error";
            }
        }
    );
}


// =========================================================
// SHOW DASHBOARD
// =========================================================

function showDashboard(username) {

    authPage.style.display =
        "none";

    dashboard.style.display =
        "block";


    const welcomeUser =
        document.getElementById(
            "welcomeUser"
        );


    if (welcomeUser) {

        welcomeUser.textContent =
            "👤 " + username;
    }


    loadPasswords();
}


// =========================================================
// CHECK LOGIN
// =========================================================

async function checkLogin() {

    try {

        const response =
            await fetch(
                "/check-login"
            );


        const data =
            await response.json();


        if (data.logged_in) {

            showDashboard(
                data.username
            );

        } else {

            authPage.style.display =
                "grid";

            dashboard.style.display =
                "none";
        }


    } catch (error) {

        console.error(
            "Login check error:",
            error
        );
    }
}


// =========================================================
// GENERATE PASSWORD
// =========================================================

async function generatePassword() {

    const length =
        Number(
            document
                .getElementById(
                    "passwordLength"
                )
                .value
        );


    const uppercase =
        document
            .getElementById(
                "uppercase"
            )
            .checked;


    const lowercase =
        document
            .getElementById(
                "lowercase"
            )
            .checked;


    const numbers =
        document
            .getElementById(
                "numbers"
            )
            .checked;


    const symbols =
        document
            .getElementById(
                "symbols"
            )
            .checked;


    // NEW: Name / custom word

    const customWordInput =
        document.getElementById(
            "customWord"
        );


    const customWord =
        customWordInput
            ? customWordInput.value.trim()
            : "";


    if (
        !uppercase &&
        !lowercase &&
        !numbers &&
        !symbols
    ) {

        showToast(
            "Select at least one character type."
        );

        return;
    }


    try {

        const response =
            await fetch(
                "/generate",
                {

                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({

                        length,

                        uppercase,

                        lowercase,

                        numbers,

                        symbols,

                        // NEW
                        custom_word:
                            customWord

                    })
                }
            );


        const data =
            await response.json();


        if (data.success) {

            document
                .getElementById(
                    "generatedPassword"
                )
                .value =
                data.password;


            showToast(
                "⚡ Password generated!"
            );


        } else {

            showToast(
                data.message
            );
        }


    } catch (error) {

        console.error(
            "Generate error:",
            error
        );

        showToast(
            "Failed to generate password."
        );
    }
}


// =========================================================
// PASSWORD LENGTH
// =========================================================

const passwordLength =
    document.getElementById(
        "passwordLength"
    );


if (passwordLength) {

    passwordLength.addEventListener(
        "input",
        function() {

            document
                .getElementById(
                    "lengthValue"
                )
                .textContent =
                this.value;

        }
    );
}


// =========================================================
// SAVE PASSWORD
// =========================================================

async function savePassword() {

    const website =
        document
            .getElementById(
                "website"
            )
            .value
            .trim();


    const account =
        document
            .getElementById(
                "account"
            )
            .value
            .trim();


    const password =
        document
            .getElementById(
                "generatedPassword"
            )
            .value;


    if (!website) {

        showToast(
            "Enter the website."
        );

        return;
    }


    if (!account) {

        showToast(
            "Enter the account."
        );

        return;
    }


    if (!password) {

        showToast(
            "Generate a password first."
        );

        return;
    }


    try {

        const response =
            await fetch(
                "/save-password",
                {

                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({

                        website,

                        account,

                        password

                    })
                }
            );


        const data =
            await response.json();


        if (data.success) {

            showToast(
                "🔐 Password saved!"
            );


            document
                .getElementById(
                    "website"
                )
                .value = "";


            document
                .getElementById(
                    "account"
                )
                .value = "";


            document
                .getElementById(
                    "customWord"
                )
                .value = "";


            document
                .getElementById(
                    "generatedPassword"
                )
                .value = "";


            loadPasswords();


        } else {

            showToast(
                data.message
            );
        }


    } catch (error) {

        console.error(
            "Save error:",
            error
        );

        showToast(
            "Failed to save password."
        );
    }
}


// =========================================================
// LOAD SAVED PASSWORDS
// =========================================================

async function loadPasswords() {

    try {

        const response =
            await fetch(
                "/my-passwords"
            );


        const data =
            await response.json();


        const list =
            document.getElementById(
                "passwordList"
            );


        if (!data.success) {

            return;
        }


        if (
            data.passwords.length === 0
        ) {

            list.innerHTML = `

                <div class="empty-state">

                    🔒

                    <p>
                        No passwords saved yet.
                    </p>

                </div>

            `;

            return;
        }


        list.innerHTML = "";


        data.passwords.forEach(
            item => {

                const card =
                    document.createElement(
                        "div"
                    );


                card.className =
                    "saved-password";


                card.innerHTML = `

                    <div class="saved-info">

                        <div class="website-icon">
                            🔑
                        </div>

                        <div>

                            <strong>
                                ${escapeHtml(
                                    item.website
                                )}
                            </strong>

                            <small>
                                ${escapeHtml(
                                    item.account
                                )}
                            </small>

                        </div>

                    </div>


                    <div class="saved-password-value">

                        <input
                            type="password"
                            value="${escapeHtml(
                                item.password
                            )}"
                            readonly>


                        <button
                            onclick="copyText('${escapeJs(
                                item.password
                            )}')">

                            📋

                        </button>


                        <button
                            onclick="toggleSavedPassword(this)">

                            👁

                        </button>

                    </div>

                `;


                list.appendChild(card);
            }
        );


    } catch (error) {

        console.error(
            "Load passwords error:",
            error
        );
    }
}


// =========================================================
// TOGGLE SAVED PASSWORD
// =========================================================

function toggleSavedPassword(button) {

    const input =
        button
            .parentElement
            .querySelector(
                "input"
            );


    if (input.type === "password") {

        input.type = "text";

        button.textContent =
            "🙈";

    } else {

        input.type = "password";

        button.textContent =
            "👁";
    }
}


// =========================================================
// COPY GENERATED PASSWORD
// =========================================================

async function copyPassword() {

    const password =
        document
            .getElementById(
                "generatedPassword"
            )
            .value;


    if (!password) {

        showToast(
            "Generate a password first."
        );

        return;
    }


    await copyText(password);
}


// =========================================================
// COPY TEXT
// =========================================================

async function copyText(text) {

    try {

        await navigator
            .clipboard
            .writeText(text);

        showToast(
            "📋 Password copied!"
        );

    } catch (error) {

        console.error(error);

        showToast(
            "Copy failed."
        );
    }
}


// =========================================================
// LOGOUT
// =========================================================

async function logout() {

    try {

        await fetch(
            "/logout"
        );

    } catch (error) {

        console.error(error);
    }


    dashboard.style.display =
        "none";

    authPage.style.display =
        "grid";


    if (loginForm) {
        loginForm.reset();
    }

    flipToLogin();
}


// =========================================================
// TOAST
// =========================================================

let toastTimer;


function showToast(message) {

    const toast =
        document.getElementById(
            "toast"
        );


    if (!toast) {
        return;
    }


    toast.textContent =
        message;


    toast.classList.add(
        "show"
    );


    clearTimeout(
        toastTimer
    );


    toastTimer =
        setTimeout(
            function() {

                toast.classList.remove(
                    "show"
                );

            },
            2500
        );
}


// =========================================================
// HTML ESCAPE
// =========================================================

function escapeHtml(text) {

    return String(text)
        .replaceAll(
            "&",
            "&amp;"
        )
        .replaceAll(
            "<",
            "&lt;"
        )
        .replaceAll(
            ">",
            "&gt;"
        )
        .replaceAll(
            '"',
            "&quot;"
        )
        .replaceAll(
            "'",
            "&#039;"
        );
}


function escapeJs(text) {

    return String(text)
        .replaceAll(
            "\\",
            "\\\\"
        )
        .replaceAll(
            "'",
            "\\'"
        )
        .replaceAll(
            "\n",
            "\\n"
        );
}


// =========================================================
// START APPLICATION
// =========================================================

checkLogin();
checkLogin();