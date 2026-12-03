class Section {
  constructor({ items = [], renderer }, containerSelector) {
    this._items = items;
    this._renderer = renderer;
    this._container = document.querySelector(containerSelector);
  }

  renderItems() {
    if (!this._container || !Array.isArray(this._items)) return;
    this._items.forEach((item) => {
      this._renderer(item);
    });
  }

  addItem(element) {
    if (!this._container || !element) return;
    this._container.prepend(element);
  }
}

export default Section;
