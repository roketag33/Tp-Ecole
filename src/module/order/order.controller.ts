import { Request, Response } from "express";
import { AddProductToOrderUsecase } from "./addProductToOrder/addProductToOrder.usecase";
import { PayOrderUsecase } from "./payOrder/payOrder.usecase";
import { CancelOrderUsecase } from "./cancelOrder/cancelOrder.usecase";
import { ShipOrderUsecase } from "./shipOrder/shipOrder.usecase";
import AppDataSource from "../../config/db.config";
import { Order } from "./Order";
import { Product } from "../product/Product";
import { OrderTypeOrmRepository } from "./orderTypeOrmRepository";

const express = require("express");
const router = express.Router();

router.post('/order/add-product', async (req: Request, res: Response, next: any) => {
    const { productId, quantity } = req.body;

    if (!productId || !quantity) {
        return res.status(400).json({ message: "Champs requis manquants" });
    }

    const orderRepository = new OrderTypeOrmRepository(AppDataSource.getRepository<Order>(Order));
    const productRepository = AppDataSource.getRepository<Product>(Product);
    
    const addProductToOrderUseCase = new AddProductToOrderUsecase(orderRepository, productRepository);

    const order = await addProductToOrderUseCase.execute(productId, quantity).catch(next);
    return res.status(201).json(order);
});

router.post('/order/:id/pay', async (req: Request, res: Response, next: any) => {
    const { id } = req.params;

    const orderRepository = new OrderTypeOrmRepository(AppDataSource.getRepository<Order>(Order));
    const productRepository = AppDataSource.getRepository<Product>(Product);
    
    const payOrderUseCase = new PayOrderUsecase(orderRepository, productRepository);

    await payOrderUseCase.execute(parseInt(id)).catch(next);
    return res.status(200).json({ message: "Commande payée avec succès" });
});

router.post('/order/:id/cancel', async (req: Request, res: Response, next: any) => {
    const { id } = req.params;

    const orderRepository = new OrderTypeOrmRepository(AppDataSource.getRepository<Order>(Order));
    const cancelOrderUseCase = new CancelOrderUsecase(orderRepository);

    await cancelOrderUseCase.execute(parseInt(id)).catch(next);
    return res.status(200).json({ message: "Commande annulée avec succès" });
});

router.post('/order/:id/ship', async (req: Request, res: Response, next: any) => {
    const { id } = req.params;

    const orderRepository = new OrderTypeOrmRepository(AppDataSource.getRepository<Order>(Order));
    const shipOrderUseCase = new ShipOrderUsecase(orderRepository);

    await shipOrderUseCase.execute(parseInt(id)).catch(next);
    return res.status(200).json({ message: "Commande expédiée avec succès" });
});

router.get('/order/:id', async (req: Request, res: Response, next: any) => {
    const { id } = req.params;

    const orderRepository = new OrderTypeOrmRepository(AppDataSource.getRepository<Order>(Order));
    const order = await orderRepository.findOneBy({ id: parseInt(id) }).catch(next);

    if (!order) {
        return res.status(404).json({ message: "Commande introuvable" });
    }

    return res.status(200).json(order);
});

module.exports = router;

