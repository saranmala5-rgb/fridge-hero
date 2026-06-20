const ingredients = [
  { name: "eggs", icon: "🥚" },
  { name: "chicken", icon: "🍗" },
  { name: "onion", icon: "🧅" },
  { name: "tomato", icon: "🍅" },
  { name: "potato", icon: "🥔" },
  { name: "carrot", icon: "🥕" },
  { name: "mushroom", icon: "🍄" },
  { name: "cheese", icon: "🧀" },
  { name: "milk", icon: "🥛" },
  { name: "bread", icon: "🍞" },
  { name: "peanut butter", icon: "🥜" },
  { name: "rice", icon: "🍚" },
  { name: "fish", icon: "🐟" },
  { name: "garlic", icon: "🧄" },
  { name: "spinach", icon: "🥬" },
  { name: "corn", icon: "🌽" },
  { name: "bell pepper", icon: "🫑" }
];

const dropdowns = document.querySelectorAll("[data-dropdown]");
const form = document.getElementById("ingredient-form");
const apiKeyInput = document.getElementById("gemini-api-key");
const resultSection = document.getElementById("recipe-result");
const recipeOutput = document.getElementById("recipe-output");
const cookButton = document.querySelector(".cook-button");
const GEMINI_MODEL = "gemini-3.5-flash";
const ingredientRequirements = [
  { id: "ingredient-1", label: "First ingredient" },
  { id: "ingredient-2", label: "Second ingredient" },
  { id: "ingredient-3", label: "Third ingredient" }
];

apiKeyInput.value = localStorage.getItem("geminiApiKey") || "";

function closeAllDropdowns(except) {
  dropdowns.forEach((dropdown) => {
    if (dropdown !== except) {
      dropdown.classList.remove("open");
      dropdown.querySelector(".combobox").setAttribute("aria-expanded", "false");
    }
  });
}

function renderOptions(dropdown, searchTerm = "") {
  const list = dropdown.querySelector(".options-list");
  const matches = ingredients.filter((ingredient) =>
    ingredient.name.toLowerCase().includes(searchTerm.toLowerCase().trim())
  );

  list.innerHTML = "";

  if (matches.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent = "No ingredients found";
    list.appendChild(empty);
    return;
  }

  matches.forEach((ingredient) => {
    const option = document.createElement("li");
    option.setAttribute("role", "option");
    option.innerHTML = `<span aria-hidden="true">${ingredient.icon}</span><span>${ingredient.name}</span>`;
    option.addEventListener("mousedown", (event) => {
      event.preventDefault();
      selectIngredient(dropdown, ingredient);
    });
    list.appendChild(option);
  });
}

function openDropdown(dropdown) {
  closeAllDropdowns(dropdown);
  dropdown.classList.add("open");
  dropdown.querySelector(".combobox").setAttribute("aria-expanded", "true");
  renderOptions(dropdown, dropdown.querySelector("input").value);
}

function selectIngredient(dropdown, ingredient) {
  const input = dropdown.querySelector("input");
  input.value = ingredient.name;
  dropdown.querySelector(".selected-icon").textContent = ingredient.icon;
  clearFieldError(input);
  dropdown.classList.remove("open");
  dropdown.querySelector(".combobox").setAttribute("aria-expanded", "false");
}

dropdowns.forEach((dropdown) => {
  const input = dropdown.querySelector("input");
  const button = dropdown.querySelector(".toggle-button");

  renderOptions(dropdown, input.value);

  input.addEventListener("focus", () => openDropdown(dropdown));
  input.addEventListener("input", () => openDropdown(dropdown));
  input.addEventListener("blur", () => {
    if (input.value.trim()) {
      clearFieldError(input);
    }
  });

  button.addEventListener("click", () => {
    if (dropdown.classList.contains("open")) {
      dropdown.classList.remove("open");
      dropdown.querySelector(".combobox").setAttribute("aria-expanded", "false");
    } else {
      input.focus();
      openDropdown(dropdown);
    }
  });

  input.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      dropdown.classList.remove("open");
      dropdown.querySelector(".combobox").setAttribute("aria-expanded", "false");
    }
  });
});

document.addEventListener("click", (event) => {
  if (!event.target.closest("[data-dropdown]")) {
    closeAllDropdowns();
  }
});

function getSelectedIngredients() {
  return ingredientRequirements
    .map((field) => document.getElementById(field.id).value.trim())
    .filter(Boolean);
}

function escapeSvgText(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function createDefaultRecipeImage() {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 440">
      <defs>
        <linearGradient id="bg" x1="0" x2="1" y1="0" y2="1">
          <stop stop-color="#161f33"/>
          <stop offset=".55" stop-color="#0b111e"/>
          <stop offset="1" stop-color="#070b14"/>
        </linearGradient>
        <linearGradient id="card" x1="0" x2="1">
          <stop stop-color="#ff9f12"/>
          <stop offset="1" stop-color="#ff784e"/>
        </linearGradient>
        <filter id="shadow" x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow dx="0" dy="18" stdDeviation="20" flood-color="#000000" flood-opacity=".42"/>
        </filter>
      </defs>
      <rect width="900" height="440" rx="30" fill="url(#bg)"/>
      <circle cx="118" cy="86" r="82" fill="#ff9f12" opacity=".11"/>
      <circle cx="780" cy="330" r="128" fill="#ff784e" opacity=".11"/>
      <g filter="url(#shadow)">
        <rect x="210" y="94" width="480" height="258" rx="32" fill="#0f1728" stroke="#263149"/>
        <rect x="250" y="136" width="400" height="48" rx="14" fill="#1b2538"/>
        <rect x="250" y="204" width="180" height="96" rx="18" fill="url(#card)"/>
        <rect x="456" y="204" width="194" height="96" rx="18" fill="#111a2b" stroke="#2b3650"/>
        <text x="340" y="264" text-anchor="middle" font-size="58">🍳</text>
        <text x="552" y="264" text-anchor="middle" font-size="58">🥗</text>
      </g>
      <text x="450" y="390" text-anchor="middle" fill="#c7c9d6" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="800">Choose ingredients to reveal your dish</text>
    </svg>
  `;

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function setFieldError(input, message) {
  const field = input.closest(".dropdown-field, .api-field");
  const error = document.getElementById(`${input.id}-error`);

  field.classList.add("has-error");
  input.setAttribute("aria-invalid", "true");
  error.textContent = message;
}

function clearFieldError(input) {
  const field = input.closest(".dropdown-field, .api-field");
  const error = document.getElementById(`${input.id}-error`);

  field.classList.remove("has-error");
  input.removeAttribute("aria-invalid");

  if (error) {
    error.textContent = "";
  }
}

function validateForm() {
  let firstInvalidInput = null;

  ingredientRequirements.forEach((field) => {
    const input = document.getElementById(field.id);

    if (!input.value.trim()) {
      setFieldError(input, `${field.label} is required.`);
      firstInvalidInput ||= input;
    } else {
      clearFieldError(input);
    }
  });

  if (!apiKeyInput.value.trim()) {
    setFieldError(apiKeyInput, "Gemini API key is required.");
    firstInvalidInput ||= apiKeyInput;
  } else {
    clearFieldError(apiKeyInput);
  }

  if (firstInvalidInput) {
    firstInvalidInput.focus();
    showRecipeMessage("Please complete all required fields before cooking.", true);
    return false;
  }

  return true;
}

apiKeyInput.addEventListener("input", () => {
  if (apiKeyInput.value.trim()) {
    clearFieldError(apiKeyInput);
  }
});

function createRecipeImage(selectedIngredients) {
  const selected = selectedIngredients
    .map((name) => ingredients.find((ingredient) => ingredient.name === name))
    .filter(Boolean);
  const labels = escapeSvgText(selected.map((ingredient) => ingredient.name).join(" + "));
  const icons = selected.map((ingredient) => ingredient.icon).join("  ");
  const safeLabels = labels || "Fridge Hero Recipe";
  const safeIcons = icons || "🍽️";

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 390">
      <defs>
        <linearGradient id="bg" x1="0" x2="1" y1="0" y2="1">
          <stop stop-color="#172238"/>
          <stop offset=".55" stop-color="#0c1322"/>
          <stop offset="1" stop-color="#070c16"/>
        </linearGradient>
        <linearGradient id="board" x1="0" x2="1">
          <stop stop-color="#ffe4aa"/>
          <stop offset="1" stop-color="#f0a34c"/>
        </linearGradient>
        <linearGradient id="bowl" x1="0" x2="1">
          <stop stop-color="#ff9f12"/>
          <stop offset="1" stop-color="#ff784e"/>
        </linearGradient>
        <filter id="shadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="18" stdDeviation="18" flood-color="#000000" flood-opacity=".43"/>
        </filter>
      </defs>
      <rect width="900" height="390" rx="28" fill="url(#bg)"/>
      <circle cx="110" cy="82" r="84" fill="#ff9f12" opacity=".1"/>
      <circle cx="790" cy="306" r="120" fill="#ff784e" opacity=".12"/>
      <g filter="url(#shadow)">
        <rect x="164" y="104" width="572" height="190" rx="42" fill="url(#board)"/>
        <circle cx="232" cy="198" r="24" fill="#c77735" opacity=".28"/>
        <rect x="298" y="138" width="304" height="128" rx="64" fill="#fff6e4"/>
        <path d="M328 204c26-58 112-78 178-50 59 25 78 77 34 101-54 29-178 19-207-17-9-11-10-22-5-34z" fill="url(#bowl)"/>
        <path d="M348 206c58-34 137-28 184 18" fill="none" stroke="#8a2f22" stroke-width="15" stroke-linecap="round" opacity=".28"/>
        <rect x="626" y="139" width="74" height="126" rx="22" fill="#111a2b" stroke="#26324a"/>
        <text x="450" y="222" text-anchor="middle" dominant-baseline="middle" font-size="56">${safeIcons}</text>
        <path d="M210 124l-20-34M246 120l6-38M668 123l25-36" stroke="#c7c9d6" stroke-width="10" stroke-linecap="round" opacity=".42"/>
      </g>
      <text x="450" y="344" text-anchor="middle" fill="#c7c9d6" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="800">${safeLabels}</text>
    </svg>
  `;

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const defaultRecipeImage = document.querySelector(".default-recipe-image");
if (defaultRecipeImage) {
  defaultRecipeImage.src = createDefaultRecipeImage();
}

function showRecipeMessage(message, isError = false, imageSrc = "") {
  resultSection.hidden = false;
  recipeOutput.replaceChildren();
  recipeOutput.classList.toggle("error", isError);
  recipeOutput.classList.remove("empty-state");

  if (imageSrc) {
    const image = document.createElement("img");
    image.className = "response-recipe-image";
    image.src = imageSrc;
    image.alt = "Generated recipe preview";
    recipeOutput.appendChild(image);
  }

  const text = document.createElement("div");
  text.className = "recipe-text";
  text.textContent = message;
  recipeOutput.appendChild(text);
}

function buildPrompt(selectedIngredients) {
  return `You are Fridge Hero, a culinary magic and plating designer.

Create one practical recipe using these ingredients: ${selectedIngredients.join(", ")}.

Return:
Recipe name
Short description
Ingredients needed
Step-by-step method
Plating idea

Keep it beginner friendly, tasty, and concise.`;
}

async function generateRecipe(selectedIngredients, apiKey) {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: buildPrompt(selectedIngredients)
              }
            ]
          }
        ]
      })
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message || "Gemini API request failed.");
  }

  return data.candidates?.[0]?.content?.parts?.[0]?.text || "No recipe was returned. Try again.";
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!validateForm()) {
    return;
  }

  const apiKey = apiKeyInput.value.trim();
  const selectedIngredients = getSelectedIngredients();

  localStorage.setItem("geminiApiKey", apiKey);
  cookButton.disabled = true;
  cookButton.textContent = "Cooking...";
  showRecipeMessage("Asking Gemini to create your recipe...");

  try {
    const recipe = await generateRecipe(selectedIngredients, apiKey);
    showRecipeMessage(recipe, false, createRecipeImage(selectedIngredients));
  } catch (error) {
    showRecipeMessage(error.message, true);
  } finally {
    cookButton.disabled = false;
    cookButton.innerHTML = '<span aria-hidden="true">🪄</span> Cook Magic <span aria-hidden="true">🪄</span>';
  }
});
