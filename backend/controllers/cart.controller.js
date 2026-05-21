const Product = require("../models/product.model");
const User = require("../models/user.model");
const AppError = require("../utilites/appError.uti");
const catchAsync = require("../utilites/catchAsync.uti");
const { logger } = require("../utilites/logger.uti");

exports.getCart = catchAsync(async (req, res) => {
  const myUser = await User.findById(req.user._id).populate(
    "cart.items.prodId",
  );

  const changedPriceItems=[]
  const unChangedPriceItems=[]

  myUser.cart.items.forEach((item)=>{
    if(item.price===item.prodId.price){
            unChangedPriceItems.push({
              product: item.prodId,
              oldPrice: item.price,
              newPrice: item.prodId.price,
              quantity: item.quantity,
            });
    }else{
      item.isPriceChanged=true
changedPriceItems.push(item)
    }
  })
  myUser.cart.items = unChangedPriceItems;
 await myUser.save();
logger.info("cart is opened");
 return res.status(200).json({
   validCartItems: unChangedPriceItems,

   changedPriceItems,
 });  

});

exports.addToCart = catchAsync(async (req, res) => {
  const { productId,quantity = 1} = req.body;
  const myUser = await User.findById(req.user._id);
  const myProduct = await Product.findById(productId);
  if (!myProduct || myProduct.isDeleted) {
    throw new AppError("Product not available", 404);
  }
  const existingItem=myUser.cart.items.find((item)=>{
    return item.prodId.toString()===productId
  })

  if(existingItem){
existingItem.quantity+=Number(quantity)
  }else{
myUser.cart.items.push({ prodId: myProduct._id, quantity: Number(quantity), price: myProduct.price });
  }

    myUser.cart.totalPrice = myUser.cart.items.reduce((acc, item) => {
      return acc + item.price * item.quantity;
    }, 0);

    await myUser.save();

  res.status(201).json({ message: "product is added tocart", data: myUser.cart });
});

exports.removeFromCart = catchAsync(async (req, res, next) => {
  const { productId } = req.body;

  const myUser = await User.findById(req.user._id);

  const cartItem = myUser.cart.items.find(
    (item) => item.prodId.toString() === productId,
  );

  if (!cartItem) {
    return next(new AppError("Product not found in cart", 404));
  }

  if (cartItem.quantity > 1) {
    cartItem.quantity -= 1;
  }

  else {
    myUser.cart.items = myUser.cart.items.filter(
      (item) => item.prodId.toString() !== productId,
    );
  }

  myUser.cart.totalPrice = myUser.cart.items.reduce((acc, item) => {
    return acc + item.price * item.quantity;
  }, 0);

  await myUser.save();

  res.status(200).json({
    message: "Cart updated successfully",
    cart: myUser.cart,
  });
});
