import { Request, Response } from "express";
import { CreateCategoryUsecase } from "./createCategory/createCategory.usecase";
import { UpdateCategoryUsecase } from "./updateCategory/updateCategory.usecase";
import { DeleteCategoryUsecase } from "./deleteCategory/deleteCategory.usecase";
import { GetCategoryUsecase } from "./getCategory/getCategory.usecase";
import { GetAllCategoriesUsecase } from "./getAllCategories/getAllCategories.usecase";
import AppDataSource from "../../config/db.config";
import { Category } from "./Category";

const express = require("express");
const router = express.Router();

router.post('/category', async (req: Request, res: Response, next: any) => {
    const { title, description, color } = req.body;

    if (!title || !description) {
        return res.status(400).json({ message: "Champs requis manquants" });
    }

    const categoryRepository = AppDataSource.getRepository<Category>(Category);
    const createCategoryUseCase = new CreateCategoryUsecase(categoryRepository);

    const category = await createCategoryUseCase.execute({
        title,
        description,
        color
    }).catch(next);

    return res.status(201).json(category);
});

router.get('/categories', async (req: Request, res: Response, next: any) => {
    const categoryRepository = AppDataSource.getRepository<Category>(Category);
    const getAllCategoriesUseCase = new GetAllCategoriesUsecase(categoryRepository);

    const categories = await getAllCategoriesUseCase.execute().catch(next);
    return res.status(200).json(categories);
});

router.get('/category/:id', async (req: Request, res: Response, next: any) => {
    const { id } = req.params;

    const categoryRepository = AppDataSource.getRepository<Category>(Category);
    const getCategoryUseCase = new GetCategoryUsecase(categoryRepository);

    const category = await getCategoryUseCase.execute(parseInt(id)).catch(next);
    return res.status(200).json(category);
});

router.put('/category/:id', async (req: Request, res: Response, next: any) => {
    const { id } = req.params;
    const { title, description, color } = req.body;

    if (!title || !description) {
        return res.status(400).json({ message: "Champs requis manquants" });
    }

    const categoryRepository = AppDataSource.getRepository<Category>(Category);
    const updateCategoryUseCase = new UpdateCategoryUsecase(categoryRepository);

    await updateCategoryUseCase.execute(parseInt(id), {
        title,
        description,
        color
    }).catch(next);

    return res.status(200).json({ message: "Catégorie modifiée avec succès" });
});

router.delete('/category/:id', async (req: Request, res: Response, next: any) => {
    const { id } = req.params;

    const categoryRepository = AppDataSource.getRepository<Category>(Category);
    const deleteCategoryUseCase = new DeleteCategoryUsecase(categoryRepository);

    await deleteCategoryUseCase.execute(parseInt(id)).catch(next);
    return res.status(200).json({ message: "Catégorie supprimée avec succès" });
});

module.exports = router;

