import Api from "./Api.js";
import Card from "./Cards.js";
import Section from "./Section.js";
import UserInfo from "./components/UserInfo.js";
import PopupWithForm from "./PopupWithForm.js";

const API_BASE_URL = "https://6aec8850fc3b911e6fd548f6.mockapi.io/api/v1";
const API_RESOURCE = "cards";

const localDefaultCards = [
  {
    localKey: "default-jiyoung",
    title: "Jiyoung Yoo",
    link: "./images/Jiyoung Yoo.jpg",
    mirrorLink: "./images/jiyoung yoo-mirror.jpg",
    description: "Poder: Control de viento",
    isLiked: false,
    likes: 0,
  },
  {
    localKey: "default-kayden",
    title: "Kayden Break",
    link: "./images/Kayden Break.jpg",
    mirrorLink: "./images/kayden-mirror.jpg",
    description: "Poder: Control de la electricidad",
    isLiked: false,
    likes: 0,
  },
  {
    localKey: "default-gastella",
    title: "Gastella",
    link: "./images/Gastella.jpg",
    mirrorLink: "./images/Gastella-mirror.jpg",
    description: "Poder: Absorbe la energia vital",
    isLiked: false,
    likes: 0,
  },
  {
    localKey: "default-kartein",
    title: "Kartein",
    link: "./images/Kartein .jpg",
    mirrorLink: "./images/kartein-mirror.jpg",
    description: "Poder: Curacion",
    isLiked: false,
    likes: 0,
  },
];

const api = new Api({
  baseUrl: API_BASE_URL,
  resource: API_RESOURCE,
});

const userInfo = new UserInfo({
  nameSelector: ".user_info_name",
  descriptionSelector: ".user_info_description",
});

function buildCardElement(cardData) {
  const card = new Card(cardData, "#card-template", {
    onToggleLike: async (cardId, updatedData) => {
      if (cardId) {
        return await api.updateCard(cardId, updatedData);
      }
      // Si es una tarjeta local sin id aún en MockAPI, la creamos o actualizamos si ya existe con el mismo title
      const existing = await api.getCards().catch(() => []);
      const match = Array.isArray(existing)
        ? existing.find((item) => item.title === updatedData.title)
        : null;

      if (match && match.id) {
        return await api.updateCard(match.id, updatedData);
      }
      return await api.createCard(updatedData);
    },
    onDeleteCard: async (cardId, cardElement) => {
      try {
        if (cardId) {
          await api.deleteCard(cardId);
        }
        cardElement.remove();
      } catch (error) {
        alert("No se pudo eliminar la tarjeta en la API. Revisa la consola.");
        throw error;
      }
    },
  });
  return card.generateCard();
}

const cardSection = new Section(
  {
    items: [],
    renderer: (item) => {
      const cardElement = buildCardElement(item);
      if (cardElement) {
        cardSection.addItem(cardElement);
      }
    },
  },
  ".card_container",
);

const profilePopup = new PopupWithForm("#popup_profile", (formData) => {
  try {
    const currentUser = userInfo.getUserInfo();
    userInfo.setUserInfo({
      name: formData.name || currentUser.name || "Jiwoo",
      description:
        formData.description ||
        currentUser.description ||
        "Poder: Electricidad",
    });
  } catch (error) {
    console.error("[script.js] Error al actualizar perfil:", error);
  }
});

const cardPopup = new PopupWithForm("#popup_card", async (formData) => {
  try {
    const cleanLink = (formData.link || "").trim();
    const payload = {
      title: (formData.title || "").trim(),
      link: cleanLink || "./images/jiwoo.jpeg",
      mirrorLink: cleanLink || "./images/jiwoo.jpeg",
      description: (formData.description || "").trim(),
      isLiked: false,
      likes: 0,
    };

    const createdCard = await api.createCard(payload);
    const cardElement = buildCardElement(createdCard);
    if (cardElement) {
      cardSection.addItem(cardElement);
    }
  } catch (error) {
    console.error("[script.js] Error al guardar tarjeta en MockAPI:", error);
    alert(
      "Error al guardar en MockAPI. Verifica la URL y los campos del recurso.",
    );
  }
});

profilePopup.setEventListeners();
cardPopup.setEventListeners();

const editProfileBtn = document.querySelector(".user_info_edit");
const openCardPopupBtn = document.querySelector(".btn_buscar_personaje");

if (editProfileBtn) {
  editProfileBtn.addEventListener("click", () => {
    const currentData = userInfo.getUserInfo();
    profilePopup.setInputValues(currentData);
    profilePopup.open();
  });
}

if (openCardPopupBtn) {
  openCardPopupBtn.addEventListener("click", () => {
    cardPopup.open();
  });
}

const initCards = async () => {
  try {
    const apiCards = await api.getCards().catch(() => []);
    const remoteList = Array.isArray(apiCards) ? apiCards : [];

    // Si en MockAPI ya existen tarjetas con el mismo nombre que las locales, usamos la de la API (conserva likes e id)
    const mergedCards = [
      ...localDefaultCards.map((localCard) => {
        const remoteMatch = remoteList.find((r) => r.title === localCard.title);
        return remoteMatch ? { ...localCard, ...remoteMatch } : localCard;
      }),
      ...remoteList.filter(
        (r) =>
          !localDefaultCards.some((localCard) => localCard.title === r.title),
      ),
    ];

    // Se recorren en reversa porque addItem usa prepend y así quedan en orden natural
    [...mergedCards].reverse().forEach((item) => {
      const cardElement = buildCardElement(item);
      if (cardElement) {
        cardSection.addItem(cardElement);
      }
    });
  } catch (error) {
    console.error("[script.js] Error al cargar tarjetas:", error);
  }
};

initCards();
