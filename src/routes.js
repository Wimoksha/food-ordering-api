const express = require("express");
const { readDB, writeDB } = require("./db");
const router = express.Router();
const STATUSES = ["pending", "confirmed", "preparing", "delivered", "cancelled"];
const nextId = items => items.length ? Math.max(...items.map(x => x.id)) + 1 : 1;

router.get("/health", (req,res) => res.json({success:true,message:"Food Ordering API is running"}));

// Foods
router.get("/foods", (req,res) => {
 let data = readDB().foods;
 if (req.query.category) data = data.filter(x => x.category.toLowerCase() === String(req.query.category).toLowerCase());
 res.json({success:true,count:data.length,data});
});
router.get("/foods/:id", (req,res) => {
 const item = readDB().foods.find(x => x.id === Number(req.params.id));
 if (!item) return res.status(404).json({success:false,message:"Food item not found"});
 res.json({success:true,data:item});
});
router.post("/foods", (req,res) => {
 const {name,category,price} = req.body;
 if (!name || !category || price === undefined || !Number.isFinite(Number(price)) || Number(price) <= 0)
  return res.status(400).json({success:false,message:"name, category and a positive numeric price are required"});
 const db = readDB();
 const item = {id:nextId(db.foods),name:String(name).trim(),category:String(category).trim(),price:Number(price),available:req.body.available !== false};
 db.foods.push(item); writeDB(db);
 res.status(201).json({success:true,message:"Food item created",data:item});
});
router.put("/foods/:id", (req,res) => {
 const db = readDB(), i = db.foods.findIndex(x => x.id === Number(req.params.id));
 if (i < 0) return res.status(404).json({success:false,message:"Food item not found"});
 const {name,category,price,available} = req.body;
 if (price !== undefined && (!Number.isFinite(Number(price)) || Number(price) <= 0))
  return res.status(400).json({success:false,message:"price must be a positive number"});
 db.foods[i] = {...db.foods[i],...(name !== undefined ? {name:String(name).trim()} : {}),
  ...(category !== undefined ? {category:String(category).trim()} : {}),
  ...(price !== undefined ? {price:Number(price)} : {}),
  ...(available !== undefined ? {available:Boolean(available)} : {})};
 writeDB(db); res.json({success:true,message:"Food item updated",data:db.foods[i]});
});
router.delete("/foods/:id", (req,res) => {
 const db = readDB(), i = db.foods.findIndex(x => x.id === Number(req.params.id));
 if (i < 0) return res.status(404).json({success:false,message:"Food item not found"});
 const deleted = db.foods.splice(i,1)[0]; writeDB(db);
 res.json({success:true,message:"Food item deleted",data:deleted});
});

// Customers
router.get("/customers", (req,res) => {
 const data = readDB().customers; res.json({success:true,count:data.length,data});
});
router.post("/customers", (req,res) => {
 const {name,email,phone} = req.body;
 if (!name || !email || !phone) return res.status(400).json({success:false,message:"name, email and phone are required"});
 const db = readDB();
 if (db.customers.some(x => x.email.toLowerCase() === String(email).toLowerCase()))
  return res.status(409).json({success:false,message:"A customer with this email already exists"});
 const customer = {id:nextId(db.customers),name:String(name).trim(),email:String(email).trim(),phone:String(phone).trim()};
 db.customers.push(customer); writeDB(db);
 res.status(201).json({success:true,message:"Customer registered",data:customer});
});

// Orders
router.get("/orders", (req,res) => {
 const data = readDB().orders; res.json({success:true,count:data.length,data});
});
router.get("/orders/:id", (req,res) => {
 const order = readDB().orders.find(x => x.id === Number(req.params.id));
 if (!order) return res.status(404).json({success:false,message:"Order not found"});
 res.json({success:true,data:order});
});
router.post("/orders", (req,res) => {
 const {customerId,items} = req.body;
 if (!Number.isInteger(Number(customerId)) || !Array.isArray(items) || !items.length)
  return res.status(400).json({success:false,message:"customerId and a non-empty items array are required"});
 const db = readDB(), customer = db.customers.find(x => x.id === Number(customerId));
 if (!customer) return res.status(404).json({success:false,message:"Customer not found"});
 const orderItems = [];
 for (const entry of items) {
  const food = db.foods.find(x => x.id === Number(entry.foodId)), quantity = Number(entry.quantity);
  if (!food) return res.status(400).json({success:false,message:`Invalid foodId: ${entry.foodId}`});
  if (!food.available) return res.status(400).json({success:false,message:`${food.name} is currently unavailable`});
  if (!Number.isInteger(quantity) || quantity < 1) return res.status(400).json({success:false,message:"Each item quantity must be a positive integer"});
  orderItems.push({foodId:food.id,name:food.name,unitPrice:food.price,quantity,subtotal:food.price*quantity});
 }
 const total = orderItems.reduce((sum,x) => sum+x.subtotal,0);
 const order = {id:nextId(db.orders),customerId:customer.id,customerName:customer.name,items:orderItems,total,status:"pending",createdAt:new Date().toISOString()};
 db.orders.push(order); writeDB(db);
 res.status(201).json({success:true,message:"Order placed successfully",data:order});
});
router.patch("/orders/:id/status", (req,res) => {
 const {status} = req.body;
 if (!STATUSES.includes(status)) return res.status(400).json({success:false,message:`status must be one of: ${STATUSES.join(", ")}`});
 const db = readDB(), order = db.orders.find(x => x.id === Number(req.params.id));
 if (!order) return res.status(404).json({success:false,message:"Order not found"});
 order.status = status; writeDB(db);
 res.json({success:true,message:"Order status updated",data:order});
});
router.delete("/orders/:id", (req,res) => {
 const db = readDB(), i = db.orders.findIndex(x => x.id === Number(req.params.id));
 if (i < 0) return res.status(404).json({success:false,message:"Order not found"});
 const deleted = db.orders.splice(i,1)[0]; writeDB(db);
 res.json({success:true,message:"Order deleted",data:deleted});
});
module.exports = router;
