// add.js - Insert sample products into collection

async function addProducts(db) {
    try {
        // Get the products collection
        const collection = db.collection('products');
        
        // Sample products data
        const products = [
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
            },
            {
                id: 4,
                name: 'Mechanical Keyboard',
                description: 'RGB backlit mechanical keyboard with blue switches',
                price: 159.99,
                units: 20
            }
        ];
        
        // Insert the products
        const result = await collection.insertMany(products);
        console.log(`${result.insertedCount} products inserted successfully`);
        
        // Display the inserted products
        const insertedProducts = await collection.find({}).toArray();
        console.log('Inserted products:');
        insertedProducts.forEach(product => {
            console.log(`  - ID: ${product.id}, Name: ${product.name}, Price: $${product.price}`);
        });
        
    } catch (error) {
        console.error('Error adding products:', error);
    }
}

module.exports = { addProducts };