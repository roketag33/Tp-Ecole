import "reflect-metadata";
import { describe, expect, test } from "@jest/globals";
import { AddProductToOrderUsecase } from "./addProductToOrder.usecase";
import { Order } from "../Order";
import { OrderLine } from "../OrderLine";
import { OrderRepository } from "../orderRepository.interface";
import { ProductRepository } from "../../product/productRepository.interface";
import { Product } from "../../product/Product";

class FakeProductRepository implements ProductRepository {
    private products: Product[] = [];

    async save(product: Product): Promise<Product> {
        return product;
    }

    async findOneBy(criteria: Partial<Product>): Promise<Product | null> {
        return this.products.find(p => p.id === criteria.id) || null;
    }

    async findAll(): Promise<Product[]> {
        return this.products;
    }

    async delete(id: number): Promise<void> {
        return;
    }

    addProduct(product: Product): void {
        this.products.push(product);
    }
}

class FakeOrderRepository implements OrderRepository {
    private order: Order | null = null;

    async save(order: Order): Promise<Order> {
        this.order = order;
        return order;
    }

    async findOneBy(criteria: Partial<Order>): Promise<Order | null> {
        return this.order;
    }

    async findCartOrder(): Promise<Order | null> {
        return this.order?.status === "cart" ? this.order : null;
    }

    setOrder(order: Order): void {
        this.order = order;
    }
}

describe("US-4 : Créer une commande / Ajouter un produit à une commande", () => {

    test("Scénario 1: création d'une nouvelle commande avec un produit", async () => {
        const productRepository = new FakeProductRepository();
        const orderRepository = new FakeOrderRepository();

        const product = new Product("Switch", "Console", 100, 10);
        product.id = 1;
        productRepository.addProduct(product);

        const useCase = new AddProductToOrderUsecase(orderRepository, productRepository);
        const order = await useCase.execute(1, 1);

        expect(order).toBeDefined();
        expect(order.status).toBe("cart");
        expect(order.lines.length).toBe(1);
        expect(order.lines[0].productId).toBe(1);
        expect(order.lines[0].quantity).toBe(1);
        expect(order.lines[0].unitPrice).toBe(100);
        expect(order.totalPrice).toBe(100);
    });

    test("Scénario 2: ajout d'un produit à une commande existante", async () => {
        const productRepository = new FakeProductRepository();
        const orderRepository = new FakeOrderRepository();

        const product1 = new Product("Switch", "Console", 100, 10);
        product1.id = 1;
        const product2 = new Product("Game", "Jeu", 50, 10);
        product2.id = 2;
        productRepository.addProduct(product1);
        productRepository.addProduct(product2);

        const existingOrder = new Order();
        existingOrder.addLine(new OrderLine(1, 1, 100));
        orderRepository.setOrder(existingOrder);

        const useCase = new AddProductToOrderUsecase(orderRepository, productRepository);
        const order = await useCase.execute(2, 1);

        expect(order.lines.length).toBe(2);
        expect(order.totalPrice).toBe(150);
    });

    test("Scénario 3: incrémentation de quantité pour un produit existant", async () => {
        const productRepository = new FakeProductRepository();
        const orderRepository = new FakeOrderRepository();

        const product = new Product("Switch", "Console", 100, 10);
        product.id = 1;
        productRepository.addProduct(product);

        const existingOrder = new Order();
        existingOrder.addLine(new OrderLine(1, 1, 100));
        orderRepository.setOrder(existingOrder);

        const useCase = new AddProductToOrderUsecase(orderRepository, productRepository);
        const order = await useCase.execute(1, 1);

        expect(order.lines.length).toBe(1);
        expect(order.lines[0].quantity).toBe(2);
        expect(order.totalPrice).toBe(200);
    });

    test("Scénario 4: échec - stock insuffisant", async () => {
        const productRepository = new FakeProductRepository();
        const orderRepository = new FakeOrderRepository();

        const product = new Product("Switch", "Console", 100, 0);
        product.id = 1;
        productRepository.addProduct(product);

        const useCase = new AddProductToOrderUsecase(orderRepository, productRepository);

        await expect(useCase.execute(1, 1)).rejects.toThrow("Stock insuffisant");
    });

    test("Scénario 5: échec - maximum 2 fois le même produit", async () => {
        const productRepository = new FakeProductRepository();
        const orderRepository = new FakeOrderRepository();

        const product = new Product("Switch", "Console", 100, 10);
        product.id = 1;
        productRepository.addProduct(product);

        const existingOrder = new Order();
        existingOrder.addLine(new OrderLine(1, 2, 100));
        orderRepository.setOrder(existingOrder);

        const useCase = new AddProductToOrderUsecase(orderRepository, productRepository);

        await expect(useCase.execute(1, 1)).rejects.toThrow("Maximum 2 fois le même produit");
    });
});

