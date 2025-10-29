import { Category } from "./Category";

export interface CategoryRepository {
    save(category: Category): Promise<Category>;
    findOneBy(criteria: Partial<Category>): Promise<Category | null>;
    findAll(): Promise<Category[]>;
    delete(id: number): Promise<void>;
}

