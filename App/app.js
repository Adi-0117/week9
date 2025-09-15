// app.js - Main database connection file
const { MongoClient } = require('mongodb');

// Connection URL and Database Name
const url = 'mongodb://localhost:27017';
const dbName = 'mydb';
const collectionName = 'products';

// Create a new MongoClient
const client = new MongoClient(url);

async function main() {
    try {
        // Connect to MongoDB server
        await client.connect();
        console.log('Connected successfully to MongoDB server');
        
        // Get database reference
        const db = client.db(dbName);
        
        // Get collection reference
        const collection = db.collection(collectionName);
        
        // Drop the collection to prevent duplication
        try {
            await collection.drop();
            console.log('Products collection dropped');
        } catch (err) {
            console.log('Collection does not exist yet, creating new one');
        }
        
        // Import and execute operation files
        console.log('\n--- Running Add Operations ---');
        const add = require('./add');
        await add.addProducts(db);
        
        console.log('\n--- Running Read Operations ---');
        const read = require('./read');
        await read.readProducts(db);
        
        console.log('\n--- Running Update Operations ---');
        const update = require('./update');
        await update.updateProduct(db);
        
        console.log('\n--- Running Remove Operations ---');
        const remove = require('./remove');
        await remove.removeProduct(db);
        
        console.log('\n--- Final Read to Show Results ---');
        await read.readProducts(db);
        
    } catch (err) {
        console.error('Error:', err);
    } finally {
        // Close the connection
        await client.close();
        console.log('\nConnection to MongoDB closed');
    }
}

// Run the main function
main();