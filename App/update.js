// update.js - Update an existing product in collection

async function updateProduct(db) {
    try {
        // Get the products collection
        const collection = db.collection('products');
        
        // Find a product to update (let's update the product with id: 2)
        const productToUpdate = await collection.findOne({ id: 2 });
        
        if (productToUpdate) {
            console.log('Product before update:');
            console.log(`  Name: ${productToUpdate.name}`);
            console.log(`  Price: $${productToUpdate.price}`);
            console.log(`  Units: ${productToUpdate.units}`);
            
            // Update the product
            const updateResult = await collection.updateOne(
                { id: 2 }, // Filter
                { 
                    $set: { 
                        name: 'Premium Wireless Mouse',
                        price: 69.99,
                        units: 45,
                        description: 'Premium ergonomic wireless mouse with advanced features'
                    } 
                } // Update
            );
            
            if (updateResult.modifiedCount > 0) {
                console.log('\nProduct updated successfully!');
                
                // Fetch and display the updated product
                const updatedProduct = await collection.findOne({ id: 2 });
                console.log('Product after update:');
                console.log(`  Name: ${updatedProduct.name}`);
                console.log(`  Price: $${updatedProduct.price}`);
                console.log(`  Units: ${updatedProduct.units}`);
            } else {
                console.log('No product was updated');
            }
        } else {
            console.log('Product with id: 2 not found');
        }
        
    } catch (error) {
        console.error('Error updating product:', error);
    }
}

module.exports = { updateProduct };