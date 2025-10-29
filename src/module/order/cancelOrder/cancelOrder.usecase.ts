import { OrderRepository } from "../orderRepository.interface";

export class CancelOrderUsecase {

    private readonly orderRepository: OrderRepository;

    constructor(orderRepository: OrderRepository) {
        this.orderRepository = orderRepository;
    }

    async execute(orderId: number): Promise<void> {
        const order = await this.orderRepository.findOneBy({ id: orderId });

        if (!order) {
            throw new Error("Commande introuvable");
        }

        order.cancel();
        await this.orderRepository.save(order);
    }
}

