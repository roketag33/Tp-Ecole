import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from "typeorm";
import { Order } from "./Order";
import { Product } from "../product/Product";

@Entity()
export class OrderLine {

    @PrimaryGeneratedColumn()
    public id: number;

    @ManyToOne(() => Order, (order: Order) => order.lines)
    @JoinColumn({ name: "orderId" })
    public order: Order;

    @Column({ type: "int" })
    public orderId: number;

    @ManyToOne(() => Product)
    @JoinColumn({ name: "productId" })
    public product: Product;

    @Column({ type: "int" })
    public productId: number;

    @Column({ type: "int" })
    public quantity: number;

    @Column({ type: "float" })
    public unitPrice: number;

    constructor(productId: number, quantity: number, unitPrice: number) {
        this.productId = productId;
        this.quantity = quantity;
        this.unitPrice = unitPrice;
    }

    public incrementQuantity(quantity: number): void {
        this.quantity += quantity;
    }

    public getTotalPrice(): number {
        return this.quantity * this.unitPrice;
    }
}

