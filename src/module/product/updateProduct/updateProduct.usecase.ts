import { ProductRepository } from "../productRepository.interface";

type UpdateProductDTO = {
    title: string;
    description: string;
    price: number;
    stock: number;
    promoPrice?: number;
    categoryId?: number;
}

export class UpdateProductUsecase {

    private readonly productRepository: ProductRepository;

    constructor(productRepository: ProductRepository) {
        this.productRepository = productRepository;
    }

    async execute(productId: number, dto: UpdateProductDTO): Promise<void> {
        const product = await this.productRepository.findOneBy({ id: productId });

        if (!product) {
            throw new Error("Produit introuvable");
        }

        product.update(
            dto.title,
            dto.description,
            dto.price,
            dto.stock,
            dto.promoPrice,
            dto.categoryId
        );

        await this.productRepository.save(product);
    }
}

