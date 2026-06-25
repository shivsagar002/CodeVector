import {
    getProducts,
    getCategoriesController,
    bulkInsertProducts,
    bulkUpdateProducts,
    getHealth,
} from "../controllers/productsController.js";
import { VALID_CATEGORIES } from "../services/productsService.js";

const PAGE_SIZE = 20;

const getProductsSchema = {
    querystring: {
        type: "object",
        properties: {
            cursor: { type: "string" },
            limit: { type: "integer", minimum: 1, maximum: 100, default: PAGE_SIZE },
            category: { type: "string", enum: VALID_CATEGORIES },
        },
        additionalProperties: false,
    },
};

const bulkInsertSchema = {
    body: {
        type: "object",
        properties: {
            products: {
                type: "array",
                minItems: 1,
                maxItems: 100,
                items: {
                    type: "object",
                    properties: {
                        name: { type: "string" },
                        description: { type: "string" },
                        price: { type: ["number", "string"] },
                        category: { type: "string" },
                        imageUrl: { type: "string" },
                        createdAt: { type: "string", format: "date-time" },
                    },
                    required: ["name", "description", "price", "category"],
                    additionalProperties: false,
                },
            },
        },
        required: ["products"],
        additionalProperties: false,
    },
};

const bulkUpdateSchema = {
    body: {
        type: "object",
        properties: {
            products: {
                type: "array",
                minItems: 1,
                maxItems: 200,
                items: {
                    type: "object",
                    properties: {
                        id: { type: "integer" },
                        name: { type: "string" },
                        description: { type: "string" },
                        price: { type: ["number", "string"] },
                        category: { type: "string" },
                        imageUrl: { type: "string" },
                    },
                    required: ["id"],
                    additionalProperties: false,
                },
            },
        },
        required: ["products"],
        additionalProperties: false,
    },
};

export function registerProductRoutes(app) {
    app.get("/api/products", { schema: getProductsSchema }, getProducts);
    app.get("/api/categories", getCategoriesController);
    app.post("/api/products/bulk", { schema: bulkInsertSchema }, bulkInsertProducts);
    app.put("/api/products/bulk", { schema: bulkUpdateSchema }, bulkUpdateProducts);
    app.get("/api/health", getHealth);
}
