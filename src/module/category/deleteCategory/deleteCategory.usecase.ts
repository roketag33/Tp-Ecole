import { CategoryRepository } from "../categoryRepository.interface";

export class DeleteCategoryUsecase {

    private readonly categoryRepository: CategoryRepository;

    constructor(categoryRepository: CategoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    async execute(categoryId: number): Promise<void> {
        const category = await this.categoryRepository.findOneBy({ id: categoryId });

        if (!category) {
            throw new Error("Catégorie introuvable");
        }

        await this.categoryRepository.delete(categoryId);
    }
}

