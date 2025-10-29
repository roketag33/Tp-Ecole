import { OrderRepository } from "../orderRepository.interface";

export class ShipOrderUsecase {

    private readonly orderRepository: OrderRepository;

    constructor(orderRepository: OrderRepository) {
        this.orderRepository = orderRepository;
    }

    async execute(orderId: number): Promise<void> {
        const order = await this.orderRepository.findOneBy({ id: orderId });

        if (!order) {
            throw new Error("Commande introuvable");
        }

        order.ship();
        await this.orderRepository.save(order);
    }
}

