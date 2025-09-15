// remove.js - Delete a product from collection

async function removeProduct(db) {
    try {
        // Get the products collection
        const collection = db.collection('products');
        
        // Find the product to delete (let's delete product with id: 4)
        const productToDelete = await collection.findOne({ id: 4 });
        
        if (productToDelete) {
            console.log('Product to be deleted:');
            console.log(`  ID: ${productToDelete.id}`);
            console.log(`  Name: ${productToDelete.name}`);
            console.log(`  Price: $${productToDelete.price}`);
            
            // Delete the product
            const deleteResult = await collection.deleteOne({ id: 4 });
            
            if (deleteResult.deletedCount > 0) {
                console.log('\nProduct deleted successfully!');
                console.log(`Deleted ${deleteResult.deletedCount} product(s)`);
            } else {
                console.log('No product was deleted');
            }
        } else {
            console.log('Product with id: 4 not found');
        }
        
        // Show remaining products count
        const remainingCount = await collection.countDocuments();
        console.log(`\nRemaining products in collection: ${remainingCount}`);
        
    } catch (error) {
        console.error('Error removing product:', error);
    }
}

module.exports = { removeProduct };