const Product = require('../models/Product');
const AppError = require('../utils/AppError');

exports.getAllProducts = async (queryString) => {
  const page = Math.max(1, parseInt(queryString.page, 10) || 1);
  const limit = Math.max(1, Math.min(100, parseInt(queryString.limit, 10) || 10));
  const skip = (page - 1) * limit;

  // 1. Filter out reserved pagination & sort parameters
  const queryObj = { ...queryString };
  const excludedFields = ['page', 'sort', 'limit', 'fields', 'search'];
  excludedFields.forEach((field) => delete queryObj[field]);

  // 2. Prepend $ to comparison operators (gte, gt, lte, lt, in)
  let queryStr = JSON.stringify(queryObj);
  queryStr = queryStr.replace(/\b(gte|gt|lte|lt|in)\b/g, (match) => `$${match}`);
  const filter = JSON.parse(queryStr);

  // 3. Deep cast all numeric strings to Numbers (Aggregation $match does not auto-cast)
  const castNumbers = (obj) => {
    for (const key in obj) {
      if (typeof obj[key] === 'object' && obj[key] !== null) {
        castNumbers(obj[key]);
      } else if (!isNaN(obj[key]) && typeof obj[key] === 'string' && obj[key].trim() !== '') {
        obj[key] = Number(obj[key]);
      }
    }
  };
  castNumbers(filter);

  // 4. Handle text search if present
  if (queryString.search) {
    filter.$text = { $search: queryString.search };
  }

  // 5. Build dynamic sort
  const sort = {};
  if (queryString.sort) {
    const fields = queryString.sort.split(',');
    fields.forEach((field) => {
      if (field.startsWith('-')) {
        sort[field.substring(1)] = -1;
      } else {
        sort[field] = 1;
      }
    });
  } else {
    sort.createdAt = -1;
  }

  // 6. Single-roundtrip $facet aggregation pipeline
  const pipeline = [
    { $match: filter },
    {
      $facet: {
        data: [
          { $sort: sort },
          { $skip: skip },
          { $limit: limit },
          { $project: { __v: 0 } },
        ],
        totalCount: [
          { $count: 'count' },
        ],
      },
    },
  ];

  const [result] = await Product.aggregate(pipeline);

  const products = result.data || [];
  const totalResults = result.totalCount[0]?.count || 0;
  const totalPages = Math.ceil(totalResults / limit) || 1;

  return {
    products,
    pagination: {
      page,
      limit,
      totalPages,
      totalResults,
    },
  };
};

exports.getProductStats = async () => {
  return await Product.aggregate([
    {
      $match: { ratingsAverage: { $gte: 3.5 } },
    },
    {
      $group: {
        _id: { $toUpper: '$category' },
        numProducts: { $sum: 1 },
        avgRating: { $avg: '$ratingsAverage' },
        avgPrice: { $avg: '$price' },
        minPrice: { $min: '$price' },
        maxPrice: { $max: '$price' },
        totalStock: { $sum: '$stock' },
      },
    },
    {
      $project: {
        _id: 1,
        numProducts: 1,
        totalStock: 1,
        avgRating: { $round: ['$avgRating', 2] },
        avgPrice: { $round: ['$avgPrice', 2] },
        minPrice: { $round: ['$minPrice', 2] },
        maxPrice: { $round: ['$maxPrice', 2] },
      },
    },
    {
      $sort: { numProducts: -1 },
    },
  ]);
};

exports.getProductById = async (id) => {
  const product = await Product.findById(id);
  if (!product) {
    throw new AppError('No product found with that ID', 404);
  }
  return product;
};

exports.createProduct = async (productData) => {
  return await Product.create(productData);
};

exports.updateProduct = async (id, updateData) => {
  const product = await Product.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  });

  if (!product) {
    throw new AppError('No product found with that ID', 404);
  }
  return product;
};

exports.deleteProduct = async (id) => {
  const product = await Product.findByIdAndDelete(id);
  if (!product) {
    throw new AppError('No product found with that ID', 404);
  }
};
