import express, { Request, Response, NextFunction } from "express";
const cors = require("cors");
const productController = require("../module/product/product.controller");
const categoryController = require("../module/category/category.controller");
const orderController = require("../module/order/order.controller");

export function buildApp() {
    const app = express();
    app.use(cors());
    app.use(express.json());

    app.get('/api/health', (req: Request, res: Response) => {
        res.send('OK');
    });

    app.use('/api', productController);
    app.use('/api', categoryController);
    app.use('/api', orderController);

    app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
        console.error(err.stack);
        res.status(400).json({ message: err.message });
    });

    return app;
}

