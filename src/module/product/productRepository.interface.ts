import { Product } from "./Product";

export interface ProductRepository {
    save(product: Product): Promise<Product>;
    findOneBy(criteria: Partial<Product>): Promise<Product | null>;
    findAll(): Promise<Product[]>;
    delete(id: number): Promise<void>;
}

