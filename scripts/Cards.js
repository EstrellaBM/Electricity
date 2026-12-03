class Card {
  constructor(
    data,
    templateSelector = "#card-template",
    { onDeleteCard, onToggleLike } = {},
  ) {
    this._data = data;
    this._id = data.id;
    this._template = document.querySelector(templateSelector);
    this._onDeleteCard = onDeleteCard;
    this._onToggleLike = onToggleLike;
    this._element = null;
  }

  _getTemplate() {
    if (!this._template) return null;
    const fragment = this._template.content.cloneNode(true);
    return fragment.querySelector(".card");
  }

  _ensureDeleteButton() {
    let deleteBtn = this._element.querySelector(".card_delete_button");
    if (!deleteBtn) {
      deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "card_delete_button";
      deleteBtn.setAttribute("aria-label", "Eliminar tarjeta");
      deleteBtn.textContent = "✕";
      this._element.prepend(deleteBtn);
    }
    return deleteBtn;
  }

  _handleCardClick() {
    this._element.classList.toggle("card--flipped");
  }

  _updateReactionUI(likeBtn, dislikeBtn) {
    const likesCount = Number(this._data.likes) || 0;
    const dislikesCount = Number(this._data.dislikes) || 0;

    if (likeBtn) {
      likeBtn.classList.toggle("card_button--liked", likesCount > 0);
      likeBtn.textContent = likesCount > 0 ? `Like (${likesCount})` : "Like";
    }

    if (dislikeBtn) {
      dislikeBtn.classList.toggle("card_button--disliked", dislikesCount > 0);
      dislikeBtn.textContent =
        dislikesCount > 0 ? `Dislike (${dislikesCount})` : "Dislike";
    }
  }

  async _saveReaction(updatedPayload) {
    const likeBtn = this._element
      ? this._element.querySelector(".card_like_button")
      : null;
    const dislikeBtn = this._element
      ? this._element.querySelector(".card_dislike_button")
      : null;

    let savedData = updatedPayload;
    if (this._onToggleLike) {
      const res = await this._onToggleLike(this._id, updatedPayload, this);
      if (res && typeof res === "object") {
        savedData = res;
        if (res.id) {
          this._id = res.id;
        }
      }
    }

    this._data = {
      ...updatedPayload,
      ...savedData,
      likes:
        savedData && typeof savedData.likes === "number"
          ? savedData.likes
          : updatedPayload.likes,
      dislikes:
        savedData && typeof savedData.dislikes === "number"
          ? savedData.dislikes
          : updatedPayload.dislikes,
    };

    this._updateReactionUI(likeBtn, dislikeBtn);
  }

  async _handleLike(e) {
    e.stopPropagation();
    const currentLikes = Number(this._data.likes) || 0;
    const nextLikesCount = currentLikes + 1;

    const updatedPayload = {
      ...this._data,
      likes: nextLikesCount,
      isLiked: true,
    };

    try {
      await this._saveReaction(updatedPayload);
    } catch (error) {
      console.error("[Card._handleLike] Error al sumar like (PUT):", error);
    }
  }

  async _handleDislike(e) {
    e.stopPropagation();
    const currentLikes = Number(this._data.likes) || 0;
    const currentDislikes = Number(this._data.dislikes) || 0;

    // Si hay likes acumulados, baja de 1 en 1; si ya está en 0, suma al contador de dislikes
    const nextLikesCount = currentLikes > 0 ? currentLikes - 1 : 0;
    const nextDislikesCount =
      currentLikes > 0 ? currentDislikes : currentDislikes + 1;

    const updatedPayload = {
      ...this._data,
      likes: nextLikesCount,
      isLiked: nextLikesCount > 0,
      dislikes: nextDislikesCount,
    };

    try {
      await this._saveReaction(updatedPayload);
    } catch (error) {
      console.error(
        "[Card._handleDislike] Error al actualizar dislike (PUT):",
        error,
      );
    }
  }

  async _handleDelete(e) {
    e.stopPropagation();
    try {
      if (this._onDeleteCard) {
        await this._onDeleteCard(this._id, this._element);
      } else {
        this.remove();
      }
    } catch (error) {
      console.error("[Card._handleDelete] No se pudo eliminar:", error);
    }
  }

  remove() {
    if (this._element) {
      this._element.remove();
      this._element = null;
    }
  }

  _setEventListeners() {
    const likeButton = this._element.querySelector(".card_like_button");
    const dislikeButton = this._element.querySelector(".card_dislike_button");
    const deleteButton = this._ensureDeleteButton();

    this._element.addEventListener("click", () => this._handleCardClick());

    this._updateReactionUI(likeButton, dislikeButton);

    if (likeButton) {
      likeButton.addEventListener("click", (e) => this._handleLike(e));
    }

    if (dislikeButton) {
      dislikeButton.addEventListener("click", (e) => this._handleDislike(e));
    }

    if (deleteButton) {
      deleteButton.addEventListener("click", (e) => this._handleDelete(e));
    }
  }

  generateCard() {
    this._element = this._getTemplate();
    if (!this._element) return null;

    const titleEl = this._element.querySelector(".card_title");
    const frontImg = this._element.querySelector(".card_image--front");
    const mirrorImg = this._element.querySelector(".card_image--mirror");
    const descriptionEl = this._element.querySelector(".card_description");

    const title = this._data.title || "Sin título";
    const description = this._data.description || "";
    const fallbackImg = "./images/jiwoo.jpeg";
    const link = (this._data.link || "").trim() || fallbackImg;
    const mirrorLink = (this._data.mirrorLink || "").trim() || link;

    if (titleEl) titleEl.textContent = title;
    if (descriptionEl) descriptionEl.textContent = description;

    [frontImg, mirrorImg].forEach((img, idx) => {
      if (!img) return;
      img.referrerPolicy = "no-referrer";
      img.src = idx === 0 ? link : mirrorLink;
      img.alt = title;
      img.addEventListener("error", () => {
        if (img.src !== fallbackImg) {
          img.src = fallbackImg;
        }
      });
    });

    this._setEventListeners();
    return this._element;
  }
}

export default Card;
