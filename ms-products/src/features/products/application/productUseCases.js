const { productNotFoundError } = require("../domain/productErrors");

function createProductUseCases({ productRepository }) {
  async function getProduct(id) {
    const product = await productRepository.findById(id);
    if (!product) throw productNotFoundError();
    return product;
  }

  async function updateProduct(id, payload) {
    const product = await productRepository.update(id, payload);
    if (!product) throw productNotFoundError();
    return product;
  }

  async function deleteProduct(id) {
    const product = await productRepository.delete(id);
    if (!product) throw productNotFoundError();
  }

  return {
    listProducts: () => productRepository.list(),
    getProduct,
    createProduct: (payload) => productRepository.create(payload),
    updateProduct,
    deleteProduct
  };
}

module.exports = { createProductUseCases };
