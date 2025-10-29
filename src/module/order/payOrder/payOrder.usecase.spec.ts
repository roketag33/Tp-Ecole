import "reflect-metadata";
import { describe, expect, test } from "@jest/globals";
import { PayOrderUsecase } from "./payOrder.usecase";
import { Order } from "../Order";
import { OrderLine } from "../OrderLine";
import { OrderRepository } from "../orderRepository.interface";
import { ProductRepository } from "../../product/productRepository.interface";
import { Product } from "../../product/Product";

class FakeProductRepository implements ProductRepository {
    private products: Product[] = [];

    async save(product: Product): Promise<Product> {
        const index = this.products.findIndex(p => p.id === product.id);
        if (index !== -1) {
            this.products[index] = product;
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
        return;
    }

    addProduct(product: Product): void {
        this.products.push(product);
    }
}

class FakeOrderRepository implements OrderRepository {
    private orders: Order[] = [];

    async save(order: Order): Promise<Order> {
        const index = this.orders.findIndex(o => o.id === order.id);
        if (index !== -1) {
            this.orders[index] = order;
        } else {
            this.orders.push(order);
        }
        return order;
    }

    async findOneBy(criteria: Partial<Order>): Promise<Order | null> {
        return this.orders.find(o => o.id === criteria.id) || null;
    }

    async findCartOrder(): Promise<Order | null> {
        return this.orders.find(o => o.status === "cart") || null;
    }

    addOrder(order: Order): void {
        this.orders.push(order);
    }
}

describe("US-5 : Payer une commande", () => {

    test("Scénario 1: paiement réussi", async () => {
        const productRepository = new FakeProductRepository();
        const orderRepository = new FakeOrderRepository();

        const product1 = new Product("Switch", "Console", 100, 10);
        product1.id = 1;
        const product2 = new Product("Game", "Jeu", 50, 10);
        product2.id = 2;
        productRepository.addProduct(product1);
        productRepository.addProduct(product2);

        const order = new Order();
        order.id = 1;
        order.addLine(new OrderLine(1, 1, 100));
        order.addLine(new OrderLine(2, 1, 50));
        orderRepository.addOrder(order);

        const useCase = new PayOrderUsecase(orderRepository, productRepository);
        await useCase.execute(1);

        const updatedOrder = await orderRepository.findOneBy({ id: 1 });
        expect(updatedOrder.status).toBe("paid");
        expect(updatedOrder.payedAt).toBeDefined();

        const updatedProduct1 = await productRepository.findOneBy({ id: 1 });
        expect(updatedProduct1.stock).toBe(9);

        const updatedProduct2 = await productRepository.findOneBy({ id: 2 });
        expect(updatedProduct2.stock).toBe(9);
    });

    test("Scénario 2: échec - commande déjà payée", async () => {
        const productRepository = new FakeProductRepository();
        const orderRepository = new FakeOrderRepository();

        const order = new Order();
        order.id = 1;
        order.status = "paid";
        orderRepository.addOrder(order);

        const useCase = new PayOrderUsecase(orderRepository, productRepository);

        await expect(useCase.execute(1)).rejects.toThrow("La commande n'est pas en statut panier");
    });
});

