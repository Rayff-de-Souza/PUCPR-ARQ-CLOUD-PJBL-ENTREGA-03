function createProductRepository(ProductModel) {
  return {
    list: () => ProductModel.find().sort({ createdAt: -1 }),
    findById: (id) => ProductModel.findById(id),
    create: (product) => ProductModel.create(product),
    update: (id, product) =>
      ProductModel.findByIdAndUpdate(id, product, {
        new: true,
        runValidators: true,
        overwrite: false
      }),
    delete: (id) => ProductModel.findByIdAndDelete(id)
  };
}

module.exports = { createProductRepository };
