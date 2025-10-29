import { Request, Response } from "express";
import { CreateProductUsecase } from "./createProduct/createProduct.usecase";
import { UpdateProductUsecase } from "./updateProduct/updateProduct.usecase";
import { DeleteProductUsecase } from "./deleteProduct/deleteProduct.usecase";
import { GetProductUsecase } from "./getProduct/getProduct.usecase";
import { GetAllProductsUsecase } from "./getAllProducts/getAllProducts.usecase";
import AppDataSource from "../../config/db.config";
import { Product } from "./Product";

const express = require("express");
const router = express.Router();

router.post('/product', async (req: Request, res: Response, next: any) => {
    const { title, description, price, stock, promoPrice, categoryId } = req.body;

    if (!title || !description || price === undefined || stock === undefined) {
        return res.status(400).json({ message: "Champs requis manquants" });
    }

    const productRepository = AppDataSource.getRepository<Product>(Product);
    const createProductUseCase = new CreateProductUsecase(productRepository);

    const product = await createProductUseCase.execute({
        title,
        description,
        price,
        stock,
        promoPrice,
        categoryId
    }).catch(next);

    return res.status(201).json(product);
});

router.get('/products', async (req: Request, res: Response, next: any) => {
    const productRepository = AppDataSource.getRepository<Product>(Product);
    const getAllProductsUseCase = new GetAllProductsUsecase(productRepository);

    const products = await getAllProductsUseCase.execute().catch(next);
    return res.status(200).json(products);
});

router.get('/product/:id', async (req: Request, res: Response, next: any) => {
    const { id } = req.params;

    const productRepository = AppDataSource.getRepository<Product>(Product);
    const getProductUseCase = new GetProductUsecase(productRepository);

    const product = await getProductUseCase.execute(parseInt(id)).catch(next);
    return res.status(200).json(product);
});

router.put('/product/:id', async (req: Request, res: Response, next: any) => {
    const { id } = req.params;
    const { title, description, price, stock, promoPrice, categoryId } = req.body;

    if (!title || !description || price === undefined || stock === undefined) {
        return res.status(400).json({ message: "Champs requis manquants" });
    }

    const productRepository = AppDataSource.getRepository<Product>(Product);
    const updateProductUseCase = new UpdateProductUsecase(productRepository);

    await updateProductUseCase.execute(parseInt(id), {
        title,
        description,
        price,
        stock,
        promoPrice,
        categoryId
    }).catch(next);

    return res.status(200).json({ message: "Produit modifié avec succès" });
});

router.delete('/product/:id', async (req: Request, res: Response, next: any) => {
    const { id } = req.params;

    const productRepository = AppDataSource.getRepository<Product>(Product);
    const deleteProductUseCase = new DeleteProductUsecase(productRepository);

    await deleteProductUseCase.execute(parseInt(id)).catch(next);
    return res.status(200).json({ message: "Produit supprimé avec succès" });
});

module.exports = router;

