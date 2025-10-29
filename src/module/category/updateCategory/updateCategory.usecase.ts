import { CategoryRepository } from "../categoryRepository.interface";

type UpdateCategoryDTO = {
    title: string;
    description: string;
    color?: string;
}

export class UpdateCategoryUsecase {

    private readonly categoryRepository: CategoryRepository;

    constructor(categoryRepository: CategoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    async execute(categoryId: number, dto: UpdateCategoryDTO): Promise<void> {
        const category = await this.categoryRepository.findOneBy({ id: categoryId });

        if (!category) {
            throw new Error("Catégorie introuvable");
        }

        category.update(dto.title, dto.description, dto.color);
        await this.categoryRepository.save(category);
    }
}

