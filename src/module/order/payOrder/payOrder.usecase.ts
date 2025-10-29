import { OrderRepository } from "../orderRepository.interface";
import { ProductRepository } from "../../product/productRepository.interface";

export class PayOrderUsecase {

    private readonly orderRepository: OrderRepository;
    private readonly productRepository: ProductRepository;

    constructor(orderRepository: OrderRepository, productRepository: ProductRepository) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
    }

    async execute(orderId: number): Promise<void> {
        const order = await this.orderRepository.findOneBy({ id: orderId });

        if (!order) {
            throw new Error("Commande introuvable");
        }

        order.pay();

        for (const line of order.lines) {
            const product = await this.productRepository.findOneBy({ id: line.productId });
            if (product) {
                product.decrementStock(line.quantity);
                await this.productRepository.save(product);
            }
        }

        await this.orderRepository.save(order);
    }
}

