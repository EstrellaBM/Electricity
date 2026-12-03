import Popup from "./Popup.js";

class PopupWithForm extends Popup {
  constructor(popupSelector, handleSubmit) {
    super(popupSelector);
    this._handleSubmit = handleSubmit;
    this._form = this._popup ? this._popup.querySelector(".form") : null;
    this._inputs = this._form
      ? Array.from(this._form.querySelectorAll("input"))
      : [];
  }

  _getInputValues() {
    const values = {};
    this._inputs.forEach((input) => {
      if (input.name) {
        values[input.name] = input.value.trim();
      }
    });
    return values;
  }

  setInputValues(data = {}) {
    this._inputs.forEach((input) => {
      if (
        input.name &&
        Object.prototype.hasOwnProperty.call(data, input.name)
      ) {
        input.value = data[input.name] ?? "";
      }
    });
  }

  setEventListeners() {
    super.setEventListeners();

    if (this._form) {
      this._form.addEventListener("submit", (e) => {
        e.preventDefault();
        const inputValues = this._getInputValues();
        this._handleSubmit(inputValues);
        this.close();
      });
    }
  }

  close() {
    super.close();
    if (this._form) {
      this._form.reset();
    }
  }
}

export default PopupWithForm;
