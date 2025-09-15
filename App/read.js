// read.js - Find and display all products from collection

async function readProducts(db) {
    try {
        // Get the products collection
        const collection = db.collection('products');
        
        // Find all products
        const products = await collection.find({}).toArray();
        
        console.log(`Found ${products.length} products in the collection:`);
        console.log('================================');
        
        // Display each product with formatting
        products.forEach((product, index) => {
            console.log(`Product ${index + 1}:`);
            console.log(`  MongoDB ID: ${product._id}`);
            console.log(`  Product ID: ${product.id}`);
            console.log(`  Name: ${product.name}`);
            console.log(`  Description: ${product.description}`);
            console.log(`  Price: $${product.price.toFixed(2)}`);
            console.log(`  Units in stock: ${product.units}`);
            console.log('--------------------------------');
        });
        
        if (products.length === 0) {
            console.log('No products found in the collection');
        }
        
    } catch (error) {
        console.error('Error reading products:', error);
    }
}

module.exports = { readProducts };