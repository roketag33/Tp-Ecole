import "reflect-metadata";
import { describe, expect, test } from "@jest/globals";
import { CreateCategoryUsecase } from "./createCategory.usecase";
import { CategoryRepository } from "../categoryRepository.interface";
import { Category } from "../Category";

class FakeCategoryRepository implements CategoryRepository {
    async save(category: Category): Promise<Category> {
        return category;
    }

    async findOneBy(criteria: Partial<Category>): Promise<Category | null> {
        return null;
    }

    async findAll(): Promise<Category[]> {
        return [];
    }

    async delete(id: number): Promise<void> {
        return;
    }
}

describe("US-3 : Créer une catégorie", () => {

    test("Scénario 1: création réussie", async () => {
        const categoryRepository = new FakeCategoryRepository();
        const createCategoryUseCase = new CreateCategoryUsecase(categoryRepository);

        const category = await createCategoryUseCase.execute({
            title: "Consoles",
            description: "Consoles de jeux vidéo",
            color: "#FF5733"
        });

        expect(category).toBeDefined();
        expect(category.title).toBe("Consoles");
        expect(category.color).toBe("#FF5733");
    });

    test("Scénario 2: création échouée - titre trop court", async () => {
        const categoryRepository = new FakeCategoryRepository();
        const createCategoryUseCase = new CreateCategoryUsecase(categoryRepository);

        await expect(
            createCategoryUseCase.execute({
                title: "Co",
                description: "Consoles de jeux vidéo"
            })
        ).rejects.toThrow("Le titre doit contenir au moins 3 caractères");
    });
});

