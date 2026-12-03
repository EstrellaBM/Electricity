this._form.addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    await this._handleSubmit(this._getInputValues());
    this.close();
  } catch (error) {
    console.error(error); // el popup queda abierto
  }
});
