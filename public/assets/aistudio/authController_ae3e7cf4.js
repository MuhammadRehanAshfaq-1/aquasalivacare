const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const users = require('../models/User');
exports.register = async (req,res)=>{const {name,email,password}=req.body;const exists=users.find(u=>u.email===email);if(exists)return res.status(400).json({message:'User already exists'});const hashedPassword=await bcrypt.hash(password,10);users.push({id:Date.now(),name,email,password:hashedPassword,role:'customer'});res.status(201).json({message:'User Registered'});};
exports.login = async (req,res)=>{const {email,password}=req.body;const user=users.find(u=>u.email===email);if(!user)return res.status(401).json({message:'Invalid Credentials'});const valid=await bcrypt.compare(password,user.password);if(!valid)return res.status(401).json({message:'Wrong Password'});const token=jwt.sign({id:user.id,role:user.role},process.env.JWT_SECRET,{expiresIn:'7d'});res.json({token});};
