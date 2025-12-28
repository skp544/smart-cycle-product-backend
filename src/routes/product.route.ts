import { Router } from "express";
import {
  deleteProduct,
  deleteProductImage,
  getLatestProduct,
  getListings,
  getProductByCategory,
  getProductDetails,
  listNewProduct,
  updateProduct,
} from "src/controllers/product.controller";
import fileParser from "src/middlewares/file-parser.middleware";
import { isAuth } from "src/middlewares/isAuth.middleware";
import validate from "src/middlewares/validator";
import { newProductSchema } from "src/utils/validationSchema";

const productRouter = Router();

productRouter.post(
  "/list",
  isAuth,
  fileParser,
  validate(newProductSchema),
  listNewProduct
);

productRouter.patch(
  "/:id",
  isAuth,
  fileParser,
  validate(newProductSchema),
  updateProduct
);

productRouter.delete("/:id", isAuth, deleteProduct);

productRouter.delete("/image/:productId/:imageId", isAuth, deleteProductImage);

productRouter.get("/detail/:id", isAuth, getProductDetails);

productRouter.get("/by-category/:category", getProductByCategory);

productRouter.get("/latest", getLatestProduct);

productRouter.get("/listings", isAuth, getListings);

export default productRouter;
