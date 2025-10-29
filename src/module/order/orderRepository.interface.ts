import { Order } from "./Order";

export interface OrderRepository {
    save(order: Order): Promise<Order>;
    findOneBy(criteria: Partial<Order>): Promise<Order | null>;
    findCartOrder(): Promise<Order | null>;
}

