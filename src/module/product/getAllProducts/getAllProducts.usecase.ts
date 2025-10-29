import { Product } from "../Product";
import { ProductRepository } from "../productRepository.interface";

export class GetAllProductsUsecase {

    private readonly productRepository: ProductRepository;

    constructor(productRepository: ProductRepository) {
        this.productRepository = productRepository;
    }

    async execute(): Promise<Product[]> {
        return await this.productRepository.findAll();
    }
}

