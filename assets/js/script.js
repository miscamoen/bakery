/* North Star Bakery javascript interactive file */

const contactStorageKey = "northStarContact";
const favoritesStorageKey = "northStarFavorites";

const menuItems = [
    { id: "sourdough", name: "Signature Sourdough Loaf" },
    { id: "multigrain", name: "Seeded Multigrain Loaf" },
    { id: "croissant", name: "Butter Croissant" },
    { id: "cinnamon", name: "Cinnamon Roll" },
    { id: "danish", name: "Seasonal Fruit Danish" }
];

const validationMessages = {
    name: "Please enter your full name so we know who to reply to.",
    email: "Please enter a valid email address such as you@example.com.",
    phone: "Please enter a phone number in the format 123-456-7890.",
    subject: "Please choose a topic so we can route your message.",
    message: "Please write a short message so we can help you."
};

function showError(fieldId, message) {
    const field = document.getElementById(fieldId);
    const errorBox = document.getElementById(fieldId + "-error");
    if (errorBox) {
        errorBox.textContent = message;
        errorBox.hidden = false;
    }
    field.setAttribute("aria-invalid", "true");
}

function clearError(fieldId) {
    const field = document.getElementById(fieldId);
    const errorBox = document.getElementById(fieldId + "-error");
    if (errorBox) {
        errorBox.textContent = "";
        errorBox.hidden = true;
    }
    field.removeAttribute("aria-invalid");
}

function validateField(fieldId) {
    const field = document.getElementById(fieldId);
    const value = field.value.trim();

    if (fieldId === "name" && value.length < 2) {
        showError(fieldId, validationMessages.name);
        return false;
    }

    if (fieldId === "email") {
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(value)) {
            showError(fieldId, validationMessages.email);
            return false;
        }
    }

    if (fieldId === "phone" && value.length > 0) {
        const phonePattern = /^[0-9]{3}-[0-9]{3}-[0-9]{4}$/;
        if (!phonePattern.test(value)) {
            showError(fieldId, validationMessages.phone);
            return false;
        }
    }

    if (fieldId === "subject" && value === "") {
        showError(fieldId, validationMessages.subject);
        return false;
    }

    if (fieldId === "message" && value.length < 10) {
        showError(fieldId, validationMessages.message);
        return false;
    }

    clearError(fieldId);
    return true;
}

function validateForm() {
    const fields = ["name", "email", "phone", "subject", "message"];
    let allValid = true;

    fields.forEach(function (fieldId) {
        const ok = validateField(fieldId);
        if (!ok) {
            allValid = false;
        }
    });

    return allValid;
}

function saveContact(data) {
    const record = {
        name: data.name,
        email: data.email,
        phone: data.phone
    };
    localStorage.setItem(contactStorageKey, JSON.stringify(record));
}

function loadContact() {
    const saved = localStorage.getItem(contactStorageKey);
    if (!saved) {
        return;
    }

    const record = JSON.parse(saved);
    const nameField = document.getElementById("name");
    const emailField = document.getElementById("email");
    const phoneField = document.getElementById("phone");

    if (nameField && record.name) {
        nameField.value = record.name;
    }
    if (emailField && record.email) {
        emailField.value = record.email;
    }
    if (phoneField && record.phone) {
        phoneField.value = record.phone;
    }
}

function showThankYou(name) {
    const form = document.getElementById("contact-form");
    const panel = document.getElementById("thank-you");
    const greeting = document.getElementById("thank-you-name");

    if (greeting && name) {
        greeting.textContent = "Thanks, " + name + ".";
    }

    form.hidden = true;
    panel.hidden = false;
}

function handleContactSubmit(event) {
    event.preventDefault();

    if (!validateForm()) {
        const firstInvalid = document.querySelector("[aria-invalid='true']");
        if (firstInvalid) {
            firstInvalid.focus();
        }
        return;
    }

    const data = {
        name: document.getElementById("name").value.trim(),
        email: document.getElementById("email").value.trim(),
        phone: document.getElementById("phone").value.trim()
    };

    saveContact(data);
    showThankYou(data.name);
}

function getFavorites() {
    const saved = localStorage.getItem(favoritesStorageKey);
    if (!saved) {
        return [];
    }
    return JSON.parse(saved);
}

function saveFavorites(favorites) {
    localStorage.setItem(favoritesStorageKey, JSON.stringify(favorites));
}

function buildFavorites() {
    const container = document.getElementById("favorites-list");
    if (!container) {
        return;
    }

    const favorites = getFavorites();
    container.innerHTML = "";

    menuItems.forEach(function (item) {
        const row = document.createElement("li");

        const label = document.createElement("span");
        label.textContent = item.name;

        const button = document.createElement("button");
        button.type = "button";
        button.dataset.itemId = item.id;

        const isSaved = favorites.indexOf(item.id) !== -1;
        button.textContent = isSaved ? "Saved" : "Save";
        button.setAttribute("aria-pressed", isSaved ? "true" : "false");

        button.addEventListener("click", function () {
            toggleFavorite(item.id);
        });

        row.appendChild(label);
        row.appendChild(button);
        container.appendChild(row);
    });

    updateFavoriteCount(favorites.length);
}

function toggleFavorite(itemId) {
    let favorites = getFavorites();

    if (favorites.indexOf(itemId) === -1) {
        favorites.push(itemId);
    } else {
        favorites = favorites.filter(function (id) {
            return id !== itemId;
        });
    }

    saveFavorites(favorites);
    buildFavorites();
    updateNavFavorites(favorites.length);
}

function updateFavoriteCount(count) {
    const countBox = document.getElementById("favorites-count");
    if (countBox) {
        countBox.textContent = "You have " + count + " saved favorite" + (count === 1 ? "" : "s") + ".";
    }
}

function updateNavFavorites(count) {
    const navCount = document.getElementById("nav-favorites-count");
    if (navCount) {
        navCount.textContent = count > 0 ? " (" + count + ")" : "";
    }
}

function loadFavoritesAcrossPages() {
    const favorites = getFavorites();
    updateFavoriteCount(favorites.length);
    updateNavFavorites(favorites.length);

    const summary = document.getElementById("home-favorites-summary");
    if (summary) {
        if (favorites.length === 0) {
            summary.textContent = "You have not saved any favorites yet. Visit the Products page to save your usual loaf or pastry.";
        } else {
            const names = favorites.map(function (id) {
                const found = menuItems.find(function (item) {
                    return item.id === id;
                });
                return found ? found.name : id;
            });
            summary.textContent = "Your saved favorites: " + names.join(", ") + ".";
        }
    }
}

function attachFieldListeners() {
    const form = document.getElementById("contact-form");
    if (!form) {
        return;
    }

    const fields = ["name", "email", "phone", "subject", "message"];
    fields.forEach(function (fieldId) {
        const field = document.getElementById(fieldId);
        if (field) {
            field.addEventListener("blur", function () {
                validateField(fieldId);
            });
        }
    });

    form.addEventListener("submit", handleContactSubmit);
}

document.addEventListener("DOMContentLoaded", function () {
    attachFieldListeners();
    loadContact();
    buildFavorites();
    loadFavoritesAcrossPages();
});