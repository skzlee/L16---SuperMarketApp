const express = require('express');
const mysql = require('mysql2');
const multer = require('multer');
const path = require('path');

const app = express();

// ============================
// Database Connection
// ============================

// local MySQL database connection
// const connection = mysql.createConnection({
//   host: 'localhost',
//   user: 'root',
//   password: 'RP738964$',
//   database: 'c237_supermarketapp'
// });

// [C237-020] Database connection to Azure MySQL Database
const connection = mysql.createConnection({
    host: 'c237-annie-mysql.mysql.database.azure.com',
    user: 'c237_020',
    password: 'c237020@2026!',
    database: 'c237_020_supermarketdb_ca2team2',
    ssl: {
        rejectUnauthorized: false
    }
});

connection.connect((err) => {
  if (err) {
    console.log(err);
    return;
  }
  console.log("Connected to MySQL");
});

// ============================
// Settings
// ============================

app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));

// ============================
// Multer
// ============================

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'public/images');
  },
  filename: (req, file, cb) => {
    cb(null, file.originalname);
  }
});

const upload = multer({ storage });

// ============================
// Home
// ============================

app.get('/', (req, res) => {

  const sql = "SELECT * FROM products";

  connection.query(sql, (error, results) => {

    if (error) {
      console.log(error);
      return res.send("Database Error");
    }

    res.render("index", {
      products: results
    });

  });

});

// ============================
// Product Details
// ============================

app.get('/product/:id', (req, res) => {

  const id = req.params.id;

  const sql = "SELECT * FROM products WHERE productId = ?";

  connection.query(sql, [id], (error, results) => {

    if (error) {
      console.log(error);
      return res.send("Database Error");
    }

    if (results.length == 0) {
      return res.send("Product not found");
    }

    res.render("product", {
      product: results[0]
    });

  });

});

// ============================
// Add Product
// ============================

app.get('/addProduct', (req, res) => {
  res.render("addProduct");
});

app.post('/addProduct', upload.single('image'), (req, res) => {

  const { name, quantity, price } = req.body;

  let image = "";

  if (req.file) {
    image = req.file.filename;
  }

  const sql = `
    INSERT INTO products
    (productName, quantity, price, image)
    VALUES (?, ?, ?, ?)
    `;

  connection.query(sql,
    [name, quantity, price, image],
    (error) => {

      if (error) {
        console.log(error);
        return res.send("Error Adding Product");
      }

      res.redirect('/');

    });

});

// ============================
// Edit Product
// ============================

app.get('/editProduct/:id', (req, res) => {

  const id = req.params.id;

  const sql = "SELECT * FROM products WHERE productId=?";

  connection.query(sql, [id], (error, results) => {

    if (error) {
      console.log(error);
      return res.send("Database Error");
    }

    if (results.length == 0) {
      return res.send("Product Not Found");
    }

    res.render("editProduct", {
      product: results[0]
    });

  });

});

// ============================
// Update Product
// ============================

app.post('/editProduct/:id', upload.single('image'), (req, res) => {

  const id = req.params.id;

  const { name, quantity, price } = req.body;

  const getProduct = "SELECT * FROM products WHERE productId=?";

  connection.query(getProduct, [id], (error, results) => {

    if (error) {
      console.log(error);
      return res.send("Database Error");
    }

    if (results.length == 0) {
      return res.send("Product Not Found");
    }

    let image = results[0].image;

    if (req.file) {
      image = req.file.filename;
    }

    const updateSql = `
        UPDATE products
        SET
        productName=?,
        quantity=?,
        price=?,
        image=?
        WHERE productId=?
        `;

    connection.query(updateSql,
      [name, quantity, price, image, id],
      (error) => {

        if (error) {
          console.log(error);
          return res.send("Update Error");
        }

        res.redirect('/');

      });

  });

});

// ============================
// Delete Product
// ============================

app.get('/deleteProduct/:id', (req, res) => {

  const id = req.params.id;

  const sql = "DELETE FROM products WHERE productId=?";

  connection.query(sql, [id], (error) => {

    if (error) {
      console.log(error);
      return res.send("Delete Error");
    }

    res.redirect('/');

  });

});

// ============================
// Server
// ============================

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});