import { ProductRepository } from "../productRepository.interface";

export class DeleteProductUsecase {

    private readonly productRepository: ProductRepository;

    constructor(productRepository: ProductRepository) {
        this.productRepository = productRepository;
    }

    async execute(productId: number): Promise<void> {
        const product = await this.productRepository.findOneBy({ id: productId });

        if (!product) {
            throw new Error("Produit introuvable");
        }

        await this.productRepository.delete(productId);
    }
}

