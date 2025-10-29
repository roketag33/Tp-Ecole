import { Entity, Column, PrimaryGeneratedColumn, OneToMany, CreateDateColumn } from "typeorm";
import { OrderLine } from "./OrderLine";

export type OrderStatus = "cart" | "paid" | "canceled" | "shipped";

@Entity()
export class Order {

    @PrimaryGeneratedColumn()
    public id: number;

    @CreateDateColumn()
    public createdAt: Date;

    @Column({ type: "varchar", length: 20, default: "cart" })
    public status: OrderStatus;

    @OneToMany(() => OrderLine, line => line.order, { cascade: true, eager: true })
    public lines: OrderLine[] = [];

    @Column({ type: "float", default: 0 })
    public totalPrice: number;

    @Column({ type: "timestamp", nullable: true })
    public payedAt: Date;

    @Column({ type: "timestamp", nullable: true })
    public canceledAt: Date;

    constructor() {
        this.status = "cart";
        this.totalPrice = 0;
        this.lines = [];
    }

    public addLine(line: OrderLine): void {
        if (this.status !== "cart") {
            throw new Error("Impossible d'ajouter un produit à une commande non panier");
        }

        const existingLine = this.lines.find(l => l.productId === line.productId);

        if (existingLine) {
            if (existingLine.quantity + line.quantity > 2) {
                throw new Error("Maximum 2 fois le même produit");
            }
            existingLine.incrementQuantity(line.quantity);
        } else {
            if (this.lines.length >= 5) {
                throw new Error("Maximum 5 produits différents par commande");
            }
            this.lines.push(line);
        }

        this.calculateTotalPrice();
    }

    public pay(): void {
        if (this.status !== "cart") {
            throw new Error("La commande n'est pas en statut panier");
        }

        if (this.lines.length === 0) {
            throw new Error("La commande doit contenir au moins un produit");
        }

        this.status = "paid";
        this.payedAt = new Date();
    }

    public cancel(): void {
        if (this.status !== "cart") {
            throw new Error("La commande n'est pas en statut panier");
        }

        this.status = "canceled";
        this.canceledAt = new Date();
    }

    public ship(): void {
        if (this.status !== "paid") {
            throw new Error("La commande doit être payée");
        }

        this.status = "shipped";
    }

    private calculateTotalPrice(): void {
        this.totalPrice = this.lines.reduce((total, line) => total + line.getTotalPrice(), 0);
    }
}

