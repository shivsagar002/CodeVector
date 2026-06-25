import {
    fetchProducts,
    getCategories,
    bulkInsertProducts as bulkInsertProductsService,
    bulkUpdateProducts as bulkUpdateProductsService,
    getHealthStatus,
} from "../services/productsService.js";

export async function getProducts(request, reply) {
    const payload = await fetchProducts(request.query);
    return reply.send(payload);
}

export async function getCategoriesController(_request, reply) {
    return reply.send({ categories: getCategories() });
}

export async function bulkInsertProducts(request, reply) {
    const inserted = await bulkInsertProductsService(request.body.products);
    return reply.code(201).send({ inserted });
}

export async function bulkUpdateProducts(request, reply) {
    const updated = await bulkUpdateProductsService(request.body.products);
    return reply.send({ updated });
}

export async function getHealth(_request, reply) {
    return reply.send(getHealthStatus());
}
