import "reflect-metadata";
import { describe, expect, test } from "@jest/globals";
import { UpdateProductUsecase } from "./updateProduct.usecase";
import { ProductRepository } from "../productRepository.interface";
import { Product } from "../Product";

class FakeProductRepository implements ProductRepository {
    private products: Product[] = [];

    async save(product: Product): Promise<Product> {
        const index = this.products.findIndex(p => p.id === product.id);
        if (index !== -1) {
            this.products[index] = product;
        } else {
            this.products.push(product);
        }
        return product;
    }

    async findOneBy(criteria: Partial<Product>): Promise<Product | null> {
        return this.products.find(p => p.id === criteria.id) || null;
    }

    async findAll(): Promise<Product[]> {
        return this.products;
    }

    async delete(id: number): Promise<void> {
        this.products = this.products.filter(p => p.id !== id);
    }

    addProduct(product: Product): void {
        this.products.push(product);
    }
}

describe("US-2 : Modifier un produit", () => {

    test("Scénario 1: modification réussie", async () => {
        const productRepository = new FakeProductRepository();
        
        const existingProduct = new Product("Switch", "Console", 299, 10);
        existingProduct.id = 1;
        productRepository.addProduct(existingProduct);

        const updateProductUseCase = new UpdateProductUsecase(productRepository);

        await updateProductUseCase.execute(1, {
            title: "Switch OLED",
            description: "Console OLED",
            price: 349,
            stock: 20
        });

        const updatedProduct = await productRepository.findOneBy({ id: 1 });
        expect(updatedProduct.title).toBe("Switch OLED");
        expect(updatedProduct.price).toBe(349);
    });

    test("Scénario 2: modification échouée - produit inexistant", async () => {
        const productRepository = new FakeProductRepository();
        const updateProductUseCase = new UpdateProductUsecase(productRepository);

        await expect(
            updateProductUseCase.execute(999, {
                title: "Switch OLED",
                description: "Console OLED",
                price: 349,
                stock: 20
            })
        ).rejects.toThrow("Produit introuvable");
    });
});

