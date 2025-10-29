import "reflect-metadata";
import { describe, expect, test } from "@jest/globals";
import { CancelOrderUsecase } from "./cancelOrder.usecase";
import { Order } from "../Order";
import { OrderRepository } from "../orderRepository.interface";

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

describe("US-6 : Annuler une commande", () => {

    test("Scénario 1: annulation réussie", async () => {
        const orderRepository = new FakeOrderRepository();

        const order = new Order();
        order.id = 1;
        orderRepository.addOrder(order);

        const useCase = new CancelOrderUsecase(orderRepository);
        await useCase.execute(1);

        const updatedOrder = await orderRepository.findOneBy({ id: 1 });
        expect(updatedOrder.status).toBe("canceled");
        expect(updatedOrder.canceledAt).toBeDefined();
    });

    test("Scénario 2: échec - commande déjà payée", async () => {
        const orderRepository = new FakeOrderRepository();

        const order = new Order();
        order.id = 1;
        order.status = "paid";
        orderRepository.addOrder(order);

        const useCase = new CancelOrderUsecase(orderRepository);

        await expect(useCase.execute(1)).rejects.toThrow("La commande n'est pas en statut panier");
    });
});

