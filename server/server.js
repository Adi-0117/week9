// server.js - Main Express server with MongoDB connection
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { MongoClient, ObjectId } = require('mongodb');

// Create Express app
const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// MongoDB connection settings
const url = 'mongodb://localhost:27017';
const dbName = 'mydb';
const collectionName = 'products';

// Create MongoDB client
const client = new MongoClient(url);

// Database variable to store connection
let db;
let productsCollection;

// Connect to MongoDB when server starts
async function connectToDatabase() {
    try {
        await client.connect();
        console.log('Connected successfully to MongoDB');
        db = client.db(dbName);
        productsCollection = db.collection(collectionName);
        
        // Initialize with sample data if collection is empty
        const count = await productsCollection.countDocuments();
        if (count === 0) {
            console.log('Initializing database with sample products...');
            const sampleProducts = [
                {
                    id: 1,
                    name: 'Laptop',
                    description: 'High-performance laptop with 16GB RAM and 512GB SSD',
                    price: 1299.99,
                    units: 15
                },
                {
                    id: 2,
                    name: 'Wireless Mouse',
                    description: 'Ergonomic wireless mouse with programmable buttons',
                    price: 49.99,
                    units: 50
                },
                {
                    id: 3,
                    name: 'USB-C Hub',
                    description: 'Multi-port USB-C hub with HDMI, USB 3.0, and SD card reader',
                    price: 79.99,
                    units: 30
                }
            ];
            await productsCollection.insertMany(sampleProducts);
            console.log('Sample products added');
        }
    } catch (error) {
        console.error('Database connection error:', error);
        process.exit(1);
    }
}

// ROUTE 1: GET all products
app.get('/products', async (req, res) => {
    try {
        const products = await productsCollection.find({}).toArray();
        res.json(products);
        console.log(`GET /products - Returned ${products.length} products`);
    } catch (error) {
        console.error('Error fetching products:', error);
        res.status(500).json({ error: 'Failed to fetch products' });
    }
});

// ROUTE 2: POST - Add a new product
app.post('/products', async (req, res) => {
    try {
        const newProduct = req.body;
        
        // Validate required fields
        if (!newProduct.id || !newProduct.name || !newProduct.description || 
            newProduct.price === undefined || newProduct.units === undefined) {
            return res.status(400).json({ 
                error: 'Missing required fields. Please provide id, name, description, price, and units' 
            });
        }
        
        // Check for duplicate ID
        const existingProduct = await productsCollection.findOne({ id: newProduct.id });
        if (existingProduct) {
            return res.status(409).json({ 
                error: `Product with ID ${newProduct.id} already exists` 
            });
        }
        
        // Ensure price is a number with 2 decimal places
        newProduct.price = parseFloat(parseFloat(newProduct.price).toFixed(2));
        newProduct.units = parseInt(newProduct.units);
        
        // Insert the new product
        const result = await productsCollection.insertOne(newProduct);
        
        // Return the inserted product with its MongoDB _id
        const insertedProduct = await productsCollection.findOne({ _id: result.insertedId });
        res.status(201).json(insertedProduct);
        console.log(`POST /products - Added new product with ID: ${newProduct.id}`);
        
    } catch (error) {
        console.error('Error adding product:', error);
        res.status(500).json({ error: 'Failed to add product' });
    }
});

// ROUTE 3: DELETE - Remove a product by MongoDB ObjectID
app.delete('/products/:id', async (req, res) => {
    try {
        const mongoId = req.params.id;
        
        // Validate ObjectID format
        if (!ObjectId.isValid(mongoId)) {
            return res.status(400).json({ error: 'Invalid product ID format' });
        }
        
        // Find the product first to return its details
        const productToDelete = await productsCollection.findOne({ _id: new ObjectId(mongoId) });
        
        if (!productToDelete) {
            return res.status(404).json({ error: 'Product not found' });
        }
        
        // Delete the product
        const result = await productsCollection.deleteOne({ _id: new ObjectId(mongoId) });
        
        if (result.deletedCount === 1) {
            res.json({ 
                message: 'Product deleted successfully', 
                deletedProduct: productToDelete 
            });
            console.log(`DELETE /products/${mongoId} - Deleted product: ${productToDelete.name}`);
        } else {
            res.status(404).json({ error: 'Product not found' });
        }
        
    } catch (error) {
        console.error('Error deleting product:', error);
        res.status(500).json({ error: 'Failed to delete product' });
    }
});

// ROUTE 4: PUT - Update a product by MongoDB ObjectID
app.put('/products/:id', async (req, res) => {
    try {
        const mongoId = req.params.id;
        const updatedData = req.body;
        
        // Validate ObjectID format
        if (!ObjectId.isValid(mongoId)) {
            return res.status(400).json({ error: 'Invalid product ID format' });
        }
        
        // Remove _id from update data if present (can't update _id)
        delete updatedData._id;
        
        // Ensure price is formatted correctly if provided
        if (updatedData.price !== undefined) {
            updatedData.price = parseFloat(parseFloat(updatedData.price).toFixed(2));
        }
        
        // Ensure units is an integer if provided
        if (updatedData.units !== undefined) {
            updatedData.units = parseInt(updatedData.units);
        }
        
        // Update the product
        const result = await productsCollection.findOneAndUpdate(
            { _id: new ObjectId(mongoId) },
            { $set: updatedData },
            { returnDocument: 'after' } // Return the updated document
        );
        
        if (result) {
            res.json(result);
            console.log(`PUT /products/${mongoId} - Updated product: ${result.name}`);
        } else {
            res.status(404).json({ error: 'Product not found' });
        }
        
    } catch (error) {
        console.error('Error updating product:', error);
        res.status(500).json({ error: 'Failed to update product' });
    }
});

// Root route for testing
app.get('/', (req, res) => {
    res.json({ 
        message: 'Product Management API Server',
        endpoints: {
            'GET /products': 'Get all products',
            'POST /products': 'Add a new product',
            'PUT /products/:id': 'Update a product by MongoDB ObjectID',
            'DELETE /products/:id': 'Delete a product by MongoDB ObjectID'
        }
    });
});

// Start server and connect to database
async function startServer() {
    await connectToDatabase();
    
    app.listen(PORT, () => {
        console.log(`Server is running on http://localhost:${PORT}`);
        console.log(`Test the API at http://localhost:${PORT}/products`);
    });
}

// Handle graceful shutdown
process.on('SIGINT', async () => {
    console.log('\nShutting down server...');
    await client.close();
    process.exit(0);
});

// Start the server
startServer();