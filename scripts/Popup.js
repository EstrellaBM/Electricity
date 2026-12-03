class Popup {
  constructor(popupSelector) {
    this._popup = document.querySelector(popupSelector);
    this._closeButton = this._popup
      ? this._popup.querySelector(".popup_close")
      : null;
    this._handleEscClose = this._handleEscClose.bind(this);
  }

  open() {
    if (!this._popup) return;
    this._popup.classList.add("popup_open");
    document.addEventListener("keydown", this._handleEscClose);
  }

  close() {
    if (!this._popup) return;
    this._popup.classList.remove("popup_open");
    document.removeEventListener("keydown", this._handleEscClose);
  }

  _handleEscClose(e) {
    if (e.key === "Escape") {
      this.close();
    }
  }

  setEventListeners() {
    if (!this._popup) return;

    if (this._closeButton) {
      this._closeButton.addEventListener("click", () => this.close());
    }

    this._popup.addEventListener("click", (e) => {
      if (e.target === this._popup) {
        this.close();
      }
    });
  }
}

export default Popup;
