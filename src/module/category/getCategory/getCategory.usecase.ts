import { Category } from "../Category";
import { CategoryRepository } from "../categoryRepository.interface";

export class GetCategoryUsecase {

    private readonly categoryRepository: CategoryRepository;

    constructor(categoryRepository: CategoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    async execute(categoryId: number): Promise<Category> {
        const category = await this.categoryRepository.findOneBy({ id: categoryId });

        if (!category) {
            throw new Error("Catégorie introuvable");
        }

        return category;
    }
}

