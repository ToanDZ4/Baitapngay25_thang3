var express = require('express');
var router = express.Router();
let inventoryModel = require('../schemas/inventory');

// get all
router.get('/', async function (req, res, next) {
    try {
        let result = await inventoryModel.find({}).populate({
            path: 'product',
            select: 'title price'
        });
        res.send(result);
    } catch (error) {
        res.status(500).send(error);
    }
});

// get inventory by ID
router.get('/:id', async function (req, res, next) {
    try {
        let id = req.params.id;
        let result = await inventoryModel.findById(id).populate({
            path: 'product',
            select: 'title price'
        });
        if (!result) {
            return res.status(404).send({ message: "Inventory not found" });
        }
        res.send(result);
    } catch (error) {
        res.status(500).send(error);
    }
});

// Add_stock ( {product, quantity} )
router.post('/add_stock', async function (req, res, next) {
    try {
        let { product, quantity } = req.body;
        if (!product || quantity == null || quantity <= 0) {
            return res.status(400).send({ message: "Invalid product or quantity" });
        }
        
        let result = await inventoryModel.findOneAndUpdate(
            { product: product },
            { $inc: { stock: quantity } },
            { new: true }
        );
        if (!result) {
            return res.status(404).send({ message: "Inventory not found for this product" });
        }
        res.send(result);
    } catch (error) {
        res.status(500).send(error);
    }
});

// Remove_stock ( {product, quantity} )
router.post('/remove_stock', async function (req, res, next) {
    try {
        let { product, quantity } = req.body;
        if (!product || quantity == null || quantity <= 0) {
            return res.status(400).send({ message: "Invalid product or quantity" });
        }

        let inventory = await inventoryModel.findOne({ product: product });
        if (!inventory) {
            return res.status(404).send({ message: "Inventory not found for this product" });
        }
        if (inventory.stock < quantity) {
            return res.status(400).send({ message: "Not enough stock to remove" });
        }

        inventory.stock -= quantity;
        await inventory.save();
        res.send(inventory);
    } catch (error) {
        res.status(500).send(error);
    }
});

// reservation : post ( {product, quantity} )
router.post('/reservation', async function (req, res, next) {
    try {
        let { product, quantity } = req.body;
        if (!product || quantity == null || quantity <= 0) {
            return res.status(400).send({ message: "Invalid product or quantity" });
        }

        let inventory = await inventoryModel.findOne({ product: product });
        if (!inventory) {
            return res.status(404).send({ message: "Inventory not found for this product" });
        }
        if (inventory.stock < quantity) {
            return res.status(400).send({ message: "Not enough stock to reserve" });
        }

        inventory.stock -= quantity;
        inventory.reserved += quantity;
        await inventory.save();
        res.send(inventory);
    } catch (error) {
        res.status(500).send(error);
    }
});

// sold : post ( {product, quantity} )
router.post('/sold', async function (req, res, next) {
    try {
        let { product, quantity } = req.body;
        if (!product || quantity == null || quantity <= 0) {
            return res.status(400).send({ message: "Invalid product or quantity" });
        }

        let inventory = await inventoryModel.findOne({ product: product });
        if (!inventory) {
            return res.status(404).send({ message: "Inventory not found for this product" });
        }
        if (inventory.reserved < quantity) {
            return res.status(400).send({ message: "Not enough reserved stock to sell" });
        }

        inventory.reserved -= quantity;
        inventory.soldCount += quantity;
        await inventory.save();
        res.send(inventory);
    } catch (error) {
        res.status(500).send(error);
    }
});

module.exports = router;
