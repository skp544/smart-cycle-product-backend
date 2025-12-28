import { UploadApiResponse } from "cloudinary";
import { RequestHandler } from "express";
import { isValidObjectId, Types } from "mongoose";
import cloudUploader, { cloudApi } from "src/cloud";
import ProductModel from "src/models/product.model";
import { UserDocument } from "src/models/user.model";
import categories from "src/utils/categories";
import { sendErrorResponse } from "src/utils/helper";

const uploadImage = async (filepath: string): Promise<UploadApiResponse> => {
  return cloudUploader.upload(filepath, {
    width: 1280,
    height: 720,
    crop: "fill",
  });
};

export const listNewProduct: RequestHandler = async (req, res) => {
  const { name, price, category, description, purchasingDate } = req.body;

  const newProduct = new ProductModel({
    name,
    price,
    category,
    description,
    purchasingDate,
  });

  const { images } = req.files;

  let invalidFileType = false;
  const isMultipleImages = Array.isArray(images);

  if (isMultipleImages && images.length > 5) {
    return sendErrorResponse({
      res,
      message: "Maximum 5 images are allowed.",
      statusCode: 422,
    });
  }

  if (isMultipleImages) {
    for (let img of images) {
      if (!img.mimetype?.startsWith("image/")) {
        invalidFileType = true;
        break;
      }
    }
  } else {
    if (images) {
      if (!images.mimetype?.startsWith("image/")) {
        invalidFileType = true;
      }
    }
  }

  if (invalidFileType) {
    return sendErrorResponse({
      res,
      message: "Invalid file type! Only image files are allowed.",
      statusCode: 422,
    });
  }

  if (isMultipleImages) {
    const uploadResponse = images.map((file) => uploadImage(file.filepath));

    const uploadResults = await Promise.all(uploadResponse);
    newProduct.images = uploadResults.map(({ secure_url, public_id }) => {
      return {
        url: secure_url,
        id: public_id,
      };
    });

    newProduct.thumbnail = newProduct.images[0].url;
  } else {
    if (images) {
      const { secure_url, public_id } = await uploadImage(images.filepath);
      newProduct.images = [
        {
          url: secure_url,
          id: public_id,
        },
      ];
      newProduct.thumbnail = secure_url;
    }
  }
  newProduct.owner = new Types.ObjectId(req.user.id);

  await newProduct.save();

  console.log("newProduct", newProduct);

  res.status(201).json({ success: true, message: "Added new product" });
};

export const updateProduct: RequestHandler = async (req, res) => {
  const { id: productId } = req.params;
  const { name, price, category, description, purchasingDate, thumbnail } =
    req.body;

  if (!isValidObjectId(productId)) {
    return sendErrorResponse({
      res,
      message: "Invalid product id!.",
      statusCode: 422,
    });
  }
  const product = await ProductModel.findByIdAndUpdate(
    {
      _id: productId,
      owner: req.user.id,
    },
    {
      name,
      price,
      category,
      description,
      purchasingDate,
    },
    { new: true }
  );

  if (!product) {
    return sendErrorResponse({
      res,
      message: "Unauthorized Request, product not found!.",
      statusCode: 404,
    });
  }

  if (typeof thumbnail === "string") product.thumbnail = thumbnail;

  const { images } = req.files;
  let invalidFileType = false;
  const isMultipleImages = Array.isArray(images);

  if (isMultipleImages) {
    const oldImages = product.images?.length || 0;
    if (oldImages + images.length > 5)
      return sendErrorResponse({
        res,
        message: "Maximum 5 images are allowed.",
        statusCode: 422,
      });
  }

  if (isMultipleImages) {
    for (let img of images) {
      if (!img.mimetype?.startsWith("image/")) {
        invalidFileType = true;
        break;
      }
    }
  } else {
    if (images) {
      if (!images.mimetype?.startsWith("image/")) {
        invalidFileType = true;
      }
    }
  }

  if (invalidFileType) {
    return sendErrorResponse({
      res,
      message: "Invalid file type! Only image files are allowed.",
      statusCode: 422,
    });
  }

  if (isMultipleImages) {
    const uploadResponse = images.map((file) => uploadImage(file.filepath));

    const uploadResults = await Promise.all(uploadResponse);
    const newImages = uploadResults.map(({ secure_url, public_id }) => {
      return {
        url: secure_url,
        id: public_id,
      };
    });

    if (product.images) product.images.push(...newImages);
    else product.images = newImages;
  } else {
    if (images) {
      const { secure_url, public_id } = await uploadImage(images.filepath);

      if (product.images)
        product.images.push({
          url: secure_url,
          id: public_id,
        });
      else product.images = [{ url: secure_url, id: public_id }];
    }
  }

  await product.save();

  res.status(201).json({ success: true, message: "Product Updated!" });
};

export const deleteProduct: RequestHandler = async (req, res) => {
  const { id: productId } = req.params;

  if (!isValidObjectId(productId)) {
    return sendErrorResponse({
      res,
      message: "Invalid product id!.",
      statusCode: 422,
    });
  }

  const product = await ProductModel.findOneAndDelete({
    _id: productId,
    owner: req.user.id,
  });

  if (!product) {
    return sendErrorResponse({
      res,
      message: "Unauthorized Request, product not found!.",
      statusCode: 404,
    });
  }

  const images = product.images || [];

  if (images.length) {
    const ids = images.map((img) => img.id);
    await cloudApi.delete_resources(ids);
  }

  res
    .status(201)
    .json({ success: true, message: "Product removed successfully!" });
};

export const deleteProductImage: RequestHandler = async (req, res) => {
  const { productId, imageId } = req.params;

  if (!isValidObjectId(productId)) {
    return sendErrorResponse({
      res,
      message: "Invalid product id!.",
      statusCode: 422,
    });
  }

  const product = await ProductModel.findOneAndUpdate(
    {
      _id: productId,
      owner: req.user.id,
    },
    {
      $pull: {
        images: {
          id: imageId,
        },
      },
    },
    { new: true }
  );

  if (!product) {
    return sendErrorResponse({
      res,
      message: "Unauthorized Request, product not found!.",
      statusCode: 404,
    });
  }

  if (product.thumbnail?.includes(imageId)) {
    const images = product.images;
    if (images) product.thumbnail = images[0].url;
    else product.thumbnail = "";

    await product.save();
  }

  await cloudUploader.destroy(imageId);

  res
    .status(201)
    .json({ success: true, message: "Image removed successfully!" });
};

export const getProductDetails: RequestHandler = async (req, res) => {
  const { id: productId } = req.params;
  if (!isValidObjectId(productId)) {
    return sendErrorResponse({
      res,
      message: "Invalid product id!.",
      statusCode: 422,
    });
  }

  const product = await ProductModel.findById(productId).populate<{
    owner: UserDocument;
  }>("owner");

  if (!product) {
    return sendErrorResponse({
      res,
      message: "Product not found!.",
      statusCode: 404,
    });
  }

  res.status(200).json({
    success: true,
    product: {
      id: product._id,
      name: product.name,
      description: product.description,
      thumbnail: product.thumbnail,
      category: product.category,
      data: product.purchasingDate,
      price: product.price,
      images: product.images?.map((img) => img.url),
    },
    seller: {
      id: product.owner._id,
      name: product.owner.name,
      avatar: product.owner.avatar?.url,
    },
  });
};

export const getProductByCategory: RequestHandler = async (req, res) => {
  const { category } = req.params;
  const { pageNo = "1", limit = "10" } = req.query as {
    pageNo: string;
    limit: string;
  };

  if (!categories.includes(category))
    return sendErrorResponse({
      res,
      message: "Invalid category!.",
      statusCode: 422,
    });

  const products = await ProductModel.find({ category })
    .sort({ createdAt: -1 })
    .skip((+pageNo - 1) * +limit)
    .limit(+limit);

  const listings = products.map((p) => {
    return {
      id: p._id,
      name: p.name,
      thumbnail: p.thumbnail,
      category: p.category,
      price: p.price,
    };
  });

  res.status(200).json({ success: true, products: listings });
};

export const getLatestProduct: RequestHandler = async (req, res) => {
  const products = await ProductModel.find().sort({ createdAt: -1 }).limit(10);

  const listings = products.map((p) => {
    return {
      id: p._id,
      name: p.name,
      thumbnail: p.thumbnail,
      category: p.category,
      price: p.price,
    };
  });

  res.status(200).json({ success: true, products: listings });
};

export const getListings: RequestHandler = async (req, res) => {
  const { pageNo = "1", limit = "10" } = req.query as {
    pageNo: string;
    limit: string;
  };

  const products = await ProductModel.find({ owner: req.user.id })
    .sort({ createdAt: -1 })
    .skip((+pageNo - 1) * +limit)
    .limit(+limit);

  const listings = products.map((p) => {
    return {
      id: p._id,
      name: p.name,
      thumbnail: p.thumbnail,
      category: p.category,
      price: p.price,
      images: p.images?.map((img) => img.url),
      description: p.description,
      date: p.purchasingDate,
      seller: {
        id: req.user.id,
        name: req.user.name,
        avatar: req.user.avatar,
      },
    };
  });

  res.status(200).json({ success: true, products: listings });
};
