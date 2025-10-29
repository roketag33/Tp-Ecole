import { Order } from "../Order";
import { OrderLine } from "../OrderLine";
import { OrderRepository } from "../orderRepository.interface";
import { ProductRepository } from "../../product/productRepository.interface";

export class AddProductToOrderUsecase {

    private readonly orderRepository: OrderRepository;
    private readonly productRepository: ProductRepository;

    constructor(orderRepository: OrderRepository, productRepository: ProductRepository) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
    }

    async execute(productId: number, quantity: number): Promise<Order> {
        const product = await this.productRepository.findOneBy({ id: productId });

        if (!product) {
            throw new Error("Produit introuvable");
        }

        if (product.stock < quantity) {
            throw new Error("Stock insuffisant");
        }

        let order = await this.orderRepository.findCartOrder();

        if (!order) {
            order = new Order();
        }

        const orderLine = new OrderLine(productId, quantity, product.price);
        order.addLine(orderLine);

        return await this.orderRepository.save(order);
    }
}

