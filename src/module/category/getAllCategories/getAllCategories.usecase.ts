import { Category } from "../Category";
import { CategoryRepository } from "../categoryRepository.interface";

export class GetAllCategoriesUsecase {

    private readonly categoryRepository: CategoryRepository;

    constructor(categoryRepository: CategoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    async execute(): Promise<Category[]> {
        return await this.categoryRepository.findAll();
    }
}

