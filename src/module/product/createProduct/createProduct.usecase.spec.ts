import "reflect-metadata";
import { describe, expect, test } from "@jest/globals";
import { CreateProductUsecase } from "./createProduct.usecase";
import { ProductRepository } from "../productRepository.interface";
import { Product } from "../Product";

class FakeProductRepository implements ProductRepository {
    async save(product: Product): Promise<Product> {
        return product;
    }

    async findOneBy(criteria: Partial<Product>): Promise<Product | null> {
        return null;
    }

    async findAll(): Promise<Product[]> {
        return [];
    }

    async delete(id: number): Promise<void> {
        return;
    }
}

describe("US-1 : Créer un produit", () => {

    test("Scénario 1: création réussie d'un produit", async () => {
        const productRepository = new FakeProductRepository();
        const createProductUseCase = new CreateProductUsecase(productRepository);

        const product = await createProductUseCase.execute({
            title: "Nintendo Switch",
            description: "Console de jeu portable",
            price: 299,
            stock: 50
        });

        expect(product).toBeDefined();
        expect(product.title).toBe("Nintendo Switch");
        expect(product.price).toBe(299);
        expect(product.stock).toBe(50);
    });

    test("Scénario 2: création échouée - titre trop court", async () => {
        const productRepository = new FakeProductRepository();
        const createProductUseCase = new CreateProductUsecase(productRepository);

        await expect(
            createProductUseCase.execute({
                title: "NS",
                description: "Console de jeu portable",
                price: 299,
                stock: 50
            })
        ).rejects.toThrow("Le titre doit contenir au moins 3 caractères");
    });

    test("Scénario 3: création échouée - prix négatif", async () => {
        const productRepository = new FakeProductRepository();
        const createProductUseCase = new CreateProductUsecase(productRepository);

        await expect(
            createProductUseCase.execute({
                title: "Nintendo Switch",
                description: "Console de jeu portable",
                price: -10,
                stock: 50
            })
        ).rejects.toThrow("Le prix doit être supérieur à 0");
    });

    test("Scénario 4: création échouée - prix promo supérieur au prix", async () => {
        const productRepository = new FakeProductRepository();
        const createProductUseCase = new CreateProductUsecase(productRepository);

        await expect(
            createProductUseCase.execute({
                title: "Nintendo Switch",
                description: "Console de jeu portable",
                price: 200,
                stock: 50,
                promoPrice: 250
            })
        ).rejects.toThrow("Le prix promo doit être inférieur au prix");
    });
});

