import { Repository } from "typeorm";
import { Order } from "./Order";
import { OrderRepository } from "./orderRepository.interface";

export class OrderTypeOrmRepository implements OrderRepository {
    
    private readonly repository: Repository<Order>;

    constructor(repository: Repository<Order>) {
        this.repository = repository;
    }

    async save(order: Order): Promise<Order> {
        return await this.repository.save(order);
    }

    async findOneBy(criteria: Partial<Order>): Promise<Order | null> {
        return await this.repository.findOne({ 
            where: criteria,
            relations: ['lines', 'lines.product']
        });
    }

    async findCartOrder(): Promise<Order | null> {
        return await this.repository.findOne({ 
            where: { status: 'cart' },
            relations: ['lines', 'lines.product']
        });
    }
}

