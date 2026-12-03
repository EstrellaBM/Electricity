class Api {
  constructor({ baseUrl, resource = "cards", headers = {} }) {
    this._baseUrl = baseUrl.replace(/\/+$/, "");
    this._resource = resource.replace(/^\/+|\/+$/g, "");
    this._headers = {
      "Content-Type": "application/json",
      ...headers,
    };
  }

  _getEndpoint(id = "") {
    return id
      ? `${this._baseUrl}/${this._resource}/${id}`
      : `${this._baseUrl}/${this._resource}`;
  }

  async _checkResponse(res) {
    if (!res.ok) {
      const errorText = await res.text().catch(() => "");
      throw new Error(
        `Error HTTP ${res.status} (${res.statusText})${errorText ? `: ${errorText}` : ""}`,
      );
    }
    if (res.status === 204) return null;
    return res.json();
  }

  async getCards() {
    try {
      const res = await fetch(this._getEndpoint(), {
        method: "GET",
        headers: this._headers,
      });
      return await this._checkResponse(res);
    } catch (error) {
      console.error("[Api.getCards] Fallo al obtener tarjetas:", error);
      throw error;
    }
  }

  async createCard(data) {
    try {
      const res = await fetch(this._getEndpoint(), {
        method: "POST",
        headers: this._headers,
        body: JSON.stringify(data),
      });
      return await this._checkResponse(res);
    } catch (error) {
      console.error("[Api.createCard] Fallo al crear tarjeta:", error);
      throw error;
    }
  }

  async updateCard(cardId, data) {
    try {
      if (!cardId)
        throw new Error("Se requiere el id de la tarjeta para actualizar.");
      const res = await fetch(this._getEndpoint(cardId), {
        method: "PUT",
        headers: this._headers,
        body: JSON.stringify(data),
      });
      return await this._checkResponse(res);
    } catch (error) {
      console.error(
        `[Api.updateCard] Fallo al actualizar tarjeta ${cardId}:`,
        error,
      );
      throw error;
    }
  }

  async deleteCard(cardId) {
    try {
      if (!cardId)
        throw new Error("Se requiere el id de la tarjeta para eliminar.");
      const res = await fetch(this._getEndpoint(cardId), {
        method: "DELETE",
        headers: this._headers,
      });
      return await this._checkResponse(res);
    } catch (error) {
      console.error(
        `[Api.deleteCard] Fallo al eliminar tarjeta ${cardId}:`,
        error,
      );
      throw error;
    }
  }
}

export default Api;
