const imageInput = document.getElementById("card-image");
const form = document.getElementById("card-form");
const cardName = document.getElementById("card-name");
const faction = document.getElementById("faction");
const power = document.getElementById("power");
const ability = document.getElementById("ability");
const preview = document.getElementById("image-preview");
const cardsContainer = document.querySelector(".cards-container");
const submitButton = document.querySelector(".submit-button");

let cards = [];
let editingId = null;
let currentImage = "";

imageInput.addEventListener("change", () => {
    const file = imageInput.files[0];

    if (file) {
        const reader = new FileReader();

        reader.onload = () => {
            currentImage = reader.result;
            preview.src = currentImage;
            preview.style.display = "block";
        };

        reader.readAsDataURL(file);
    }
});

form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (currentImage === "") {
        alert("Adicione uma imagem para a carta.");
        return;
    }

    if (editingId === null) {
        const newCard = {
            id: Date.now(),
            name: cardName.value,
            faction: faction.value,
            power: power.value,
            ability: ability.value,
            image: currentImage
        };

        cards.push(newCard);
    } else {
        cards = cards.map((card) => {
            if (card.id === editingId) {
                return {
                    id: editingId,
                    name: cardName.value,
                    faction: faction.value,
                    power: power.value,
                    ability: ability.value,
                    image: currentImage
                };
            }

            return card;
        });

        editingId = null;
        submitButton.textContent = "Adicionar Carta";
    }

    saveCards();
    renderCards();
    clearForm();
});

function renderCards() {
    cardsContainer.innerHTML = "";

    cards.forEach((card) => {
        const cardElement = `
            <div class="card" data-id="${card.id}">

                <div class="card-image-area">

                    <img 
                        src="${card.image}" 
                        alt="${card.name}"
                        class="card-image"
                    >

                    <span class="card-power-badge">
                        ${card.power}
                    </span>

                </div>

                <div class="card-info">

                    <h3 class="card-title">
                        ${card.name}
                    </h3>

                    <p class="card-faction">
                        ${card.faction}
                    </p>

                    <p class="card-ability">
                        "${card.ability}"
                    </p>

                </div>

                <div class="card-actions">

                    <button class="edit-button">
                        Editar
                    </button>

                    <button class="delete-button">
                        Excluir
                    </button>

                </div>

            </div>
        `;

        cardsContainer.innerHTML += cardElement;
    });
}

function editCard(id) {
    const cardToEdit = cards.find((card) => card.id === id);

    if (cardToEdit) {
        editingId = cardToEdit.id;

        cardName.value = cardToEdit.name;
        faction.value = cardToEdit.faction;
        power.value = cardToEdit.power;
        ability.value = cardToEdit.ability;

        currentImage = cardToEdit.image;
        preview.src = currentImage;
        preview.style.display = "block";

        submitButton.textContent = "Salvar Alterações";

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }
}

function deleteCard(id) {
    const confirmDelete = confirm("Deseja realmente excluir esta carta?");

    if (confirmDelete) {
        cards = cards.filter((card) => card.id !== id);

        saveCards();
        renderCards();

        if (editingId === id) {
            editingId = null;
            clearForm();
            submitButton.textContent = "Adicionar Carta";
        }
    }
}

function saveCards() {
    localStorage.setItem(
        "gwentCards",
        JSON.stringify(cards)
    );
}

function loadCards() {
    const storedCards = localStorage.getItem("gwentCards");

    if (storedCards !== null) {
        cards = JSON.parse(storedCards);
        renderCards();
    }
}

function clearForm() {
    form.reset();

    preview.src = "";
    preview.style.display = "none";

    currentImage = "";
}

cardsContainer.addEventListener("click", (event) => {
    const cardElement = event.target.closest(".card");

    if (!cardElement) {
        return;
    }

    const cardId = Number(cardElement.dataset.id);

    if (event.target.classList.contains("edit-button")) {
        editCard(cardId);
    }

    if (event.target.classList.contains("delete-button")) {
        deleteCard(cardId);
    }
});

loadCards();

if ("serviceWorker" in navigator) {
    navigator.serviceWorker
        .register("./sw.js")
        .then(() => {
            console.log("Service Worker registrado com sucesso.");
        })
        .catch((error) => {
            console.log("Erro ao registrar Service Worker:", error);
        });
}