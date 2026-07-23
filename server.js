// ==========================================
// 1. MODULE IMPORTS & INITIALIZATION
// ==========================================

const express = require("express"); // Imports the Express.js framework to create an HTTP web server
const fs = require("fs");           // Imports Node.js File System module to synchronously read and write files
const path = require("path");       // Imports Path module to generate reliable absolute file directory paths

const app = express();              // Initializes an instance of the Express application
const PORT = 3000;                  // Sets the port number where the server will listen for requests

// Middleware: Automatically converts incoming raw JSON request bodies into JavaScript objects (populates req.body)
app.use(express.json());

// Constructs an absolute path to 'products.json' in the same folder as this server script
const productsFilePath = path.join(__dirname, "products.json");


// ==========================================
// 2. HELPER FUNCTIONS
// ==========================================

// Helper: Reads the JSON file synchronously and converts JSON text into a usable JavaScript Array/Object
const getProductsData = () => {
  const data = fs.readFileSync(productsFilePath, "utf-8"); // Read file content as a UTF-8 string
  return JSON.parse(data);                                  // Convert JSON string -> JavaScript Array
};

// Helper: Converts a JavaScript Array back into formatted JSON text and writes it back to the file
const saveProductsData = (products) => {
  // JSON.stringify(data, replacer, space) -> 'null, 2' formats the output with 2 spaces for human readability
  fs.writeFileSync(productsFilePath, JSON.stringify(products, null, 2));
};


// ==========================================
// 3. API ROUTES (CRUD OPERATIONS)
// ==========================================

// ------------------------------------------
// 1. READ ALL PRODUCTS (GET)
// Endpoint: GET http://localhost:3000/getProducts
// ------------------------------------------
app.get("/getProducts", (req, res) => {
  const products = getProductsData(); // Load all products from products.json
  res.status(200).json(products);     // Send 200 OK status along with the products array as JSON
});


// ------------------------------------------
// 2. CREATE A NEW PRODUCT (POST)
// Endpoint: POST http://localhost:3000/addProduct
// ------------------------------------------
app.post("/addProduct", (req, res) => {
  const products = getProductsData(); // Read existing products list
  
  // Destructure/extract required fields directly from the request body (sent by Thunder Client/Postman)
  const { productId, productName, description, Stock } = req.body;

  // Validation: Check if any required field is missing (Stock === undefined ensures boolean 'false' is allowed)
  if (!productId || !productName || !description || Stock === undefined) {
    return res.status(400).json({ message: "All fields are required" }); // 400 Bad Request
  }

  // Create a new product object with the provided data
  const newProduct = { productId, productName, description, Stock };
  
  products.push(newProduct);  // Append the new product to the JavaScript array
  saveProductsData(products); // Write the updated array back to products.json file

  // Return a 201 Created status along with a success message and the created data
  res.status(201).json({
    message: "Product added successfully",
    data: newProduct,
  });
});


// ------------------------------------------
// 3. DELETE A PRODUCT (DELETE)
// Endpoint: DELETE http://localhost:3000/deleteProduct/:id
// Example: DELETE http://localhost:3000/deleteProduct/3
// ------------------------------------------
app.delete("/deleteProduct/:id", (req, res) => {
  // Convert URL route parameter (:id) from a String to an Integer number
  const productId = parseInt(req.params.id); 
  const products = getProductsData();       // Read current products array from file

  // Find the index position of the product whose 'productId' matches the URL param
  const index = products.findIndex((p) => p.productId === productId);

  // If findIndex returns -1, the product was not found in the array
  if (index === -1) {
    return res.status(404).json({ message: "Product not found" }); // 404 Not Found
  }

  products.splice(index, 1);  // Remove 1 item at the calculated 'index' from the array
  saveProductsData(products); // Overwrite products.json with the updated array

  // Return a 200 OK status confirming deletion
  res.status(200).json({ message: "Product deleted successfully" });
});


// ------------------------------------------
// 4. UPDATE A PRODUCT (PUT)
// Endpoint: PUT http://localhost:3000/updateProduct/:id
// Example: PUT http://localhost:3000/updateProduct/1
// ------------------------------------------
app.put("/updateProduct/:id", (req, res) => {
  const productId = parseInt(req.params.id); // Get product ID from URL parameter
  const { description } = req.body;           // Extract new description from request body
  const products = getProductsData();         // Load current products array

  // Find reference to the exact product object matching the ID
  const product = products.find((p) => p.productId === productId);

  // If no product matches the provided ID, stop execution and return 404
  if (!product) {
    return res.status(404).json({ message: "Product not found" }); // 404 Not Found
  }

  // If a new description was sent in the body, update the product's description property
  if (description) {
    product.description = description;
  }

  saveProductsData(products); // Save changes back to products.json file

  // Return a 200 OK status with the modified product details
  res.status(200).json({
    message: "Product updated successfully",
    data: product,
  });
});


// ==========================================
// 4. SERVER LISTENER
// ==========================================

// Starts the server and listens for incoming connections on PORT 3000
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});