class UserInfo {
  constructor({ nameSelector, descriptionSelector }) {
    this._nameElement = document.querySelector(nameSelector);
    this._descriptionElement = document.querySelector(descriptionSelector);
  }

  getUserInfo() {
    return {
      name: this._nameElement ? this._nameElement.textContent.trim() : "",
      description: this._descriptionElement
        ? this._descriptionElement.textContent.trim()
        : "",
    };
  }

  setUserInfo({ name, description }) {
    if (this._nameElement && name) {
      this._nameElement.textContent = name.trim();
    }
    if (this._descriptionElement && description) {
      this._descriptionElement.textContent = description.trim();
    }
  }
}

export default UserInfo;
