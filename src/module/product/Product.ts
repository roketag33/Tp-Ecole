import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from "typeorm";
import { Category } from "../category/Category";

@Entity()
export class Product {

    @PrimaryGeneratedColumn()
    public id: number;

    @Column({ type: "varchar", length: 100 })
    public title: string;

    @Column({ type: "varchar", length: 500 })
    public description: string;

    @Column({ type: "float" })
    public price: number;

    @Column({ type: "float", nullable: true })
    public promoPrice: number;

    @Column({ type: "int" })
    public stock: number;

    @ManyToOne(() => Category, { nullable: true })
    @JoinColumn({ name: "categoryId" })
    public category: Category;

    @Column({ type: "int", nullable: true })
    public categoryId: number;

    constructor(title: string, description: string, price: number, stock: number, promoPrice?: number, categoryId?: number) {
        this.validateTitle(title);
        this.validateDescription(description);
        this.validatePrice(price);
        this.validateStock(stock);
        
        if (promoPrice !== undefined) {
            this.validatePromoPrice(price, promoPrice);
        }

        this.title = title;
        this.description = description;
        this.price = price;
        this.stock = stock;
        this.promoPrice = promoPrice;
        this.categoryId = categoryId;
    }

    public update(title: string, description: string, price: number, stock: number, promoPrice?: number, categoryId?: number): void {
        this.validateTitle(title);
        this.validateDescription(description);
        this.validatePrice(price);
        this.validateStock(stock);
        
        if (promoPrice !== undefined) {
            this.validatePromoPrice(price, promoPrice);
        }

        this.title = title;
        this.description = description;
        this.price = price;
        this.stock = stock;
        this.promoPrice = promoPrice;
        this.categoryId = categoryId;
    }

    public decrementStock(quantity: number): void {
        if (this.stock < quantity) {
            throw new Error("Stock insuffisant");
        }
        this.stock -= quantity;
    }

    private validateTitle(title: string): void {
        if (title.length < 3) {
            throw new Error("Le titre doit contenir au moins 3 caractères");
        }
        if (title.length > 100) {
            throw new Error("Le titre doit contenir maximum 100 caractères");
        }
    }

    private validateDescription(description: string): void {
        if (description.length < 3) {
            throw new Error("La description doit contenir au moins 3 caractères");
        }
        if (description.length > 500) {
            throw new Error("La description doit contenir maximum 500 caractères");
        }
    }

    private validatePrice(price: number): void {
        if (price <= 0) {
            throw new Error("Le prix doit être supérieur à 0");
        }
        if (price >= 30000) {
            throw new Error("Le prix doit être inférieur à 30000");
        }
    }

    private validateStock(stock: number): void {
        if (stock < 0) {
            throw new Error("Le stock doit être supérieur ou égal à 0");
        }
    }

    private validatePromoPrice(price: number, promoPrice: number): void {
        if (promoPrice >= price) {
            throw new Error("Le prix promo doit être inférieur au prix");
        }
        if (promoPrice < 0) {
            throw new Error("Le prix promo doit être supérieur à 0");
        }
    }
}

