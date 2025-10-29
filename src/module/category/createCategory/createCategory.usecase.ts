import { Category } from "../Category";
import { CategoryRepository } from "../categoryRepository.interface";

type CreateCategoryDTO = {
    title: string;
    description: string;
    color?: string;
}

export class CreateCategoryUsecase {

    private readonly categoryRepository: CategoryRepository;

    constructor(categoryRepository: CategoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    async execute(dto: CreateCategoryDTO): Promise<Category> {
        const category = new Category(dto.title, dto.description, dto.color);
        return await this.categoryRepository.save(category);
    }
}

