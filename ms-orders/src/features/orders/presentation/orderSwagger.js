const swaggerJSDoc = require("swagger-jsdoc");

const orderSwaggerSpec = swaggerJSDoc({
  definition: {
    openapi: "3.0.0",
    info: { title: "Orders API", version: "1.0.0" },
    paths: {
      "/health": {
        get: {
          summary: "Retorna status do servico",
          responses: { 200: { description: "Servico operacional" } }
        }
      },
      "/orders": {
        get: {
          summary: "Lista pedidos",
          responses: { 200: { description: "Lista de pedidos" } }
        },
        post: {
          summary: "Cria pedido",
          responses: { 201: { description: "Pedido criado" } }
        }
      },
      "/orders/{id}": {
        get: {
          summary: "Busca pedido por ID",
          responses: {
            200: { description: "Pedido encontrado" },
            404: { description: "Pedido nao encontrado" }
          }
        },
        put: {
          summary: "Atualiza pedido por ID",
          responses: {
            200: { description: "Pedido atualizado" },
            404: { description: "Pedido nao encontrado" }
          }
        },
        delete: {
          summary: "Remove pedido por ID",
          responses: {
            204: { description: "Pedido removido" },
            404: { description: "Pedido nao encontrado" }
          }
        }
      }
    }
  },
  apis: []
});

module.exports = { orderSwaggerSpec };
