import { Product } from "../Product";
import { ProductRepository } from "../productRepository.interface";

export class GetProductUsecase {

    private readonly productRepository: ProductRepository;

    constructor(productRepository: ProductRepository) {
        this.productRepository = productRepository;
    }

    async execute(productId: number): Promise<Product> {
        const product = await this.productRepository.findOneBy({ id: productId });

        if (!product) {
            throw new Error("Produit introuvable");
        }

        return product;
    }
}

