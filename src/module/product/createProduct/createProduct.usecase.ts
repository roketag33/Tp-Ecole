import { Product } from "../Product";
import { ProductRepository } from "../productRepository.interface";

type CreateProductDTO = {
    title: string;
    description: string;
    price: number;
    stock: number;
    promoPrice?: number;
    categoryId?: number;
}

export class CreateProductUsecase {

    private readonly productRepository: ProductRepository;

    constructor(productRepository: ProductRepository) {
        this.productRepository = productRepository;
    }

    async execute(dto: CreateProductDTO): Promise<Product> {
        const product = new Product(
            dto.title,
            dto.description,
            dto.price,
            dto.stock,
            dto.promoPrice,
            dto.categoryId
        );

        return await this.productRepository.save(product);
    }
}

