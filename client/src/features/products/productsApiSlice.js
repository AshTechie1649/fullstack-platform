import { apiSlice } from '../../services/apiSlice';

export const productsApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getProducts: builder.query({
      query: (params = {}) => {
        const searchParams = new URLSearchParams();

        if (params.page) searchParams.set('page', params.page);
        if (params.limit) searchParams.set('limit', params.limit);
        if (params.sort) searchParams.set('sort', params.sort);
        if (params.category && params.category !== 'all') {
          searchParams.set('category', params.category);
        }
        if (params.search?.trim()) {
          searchParams.set('search', params.search.trim());
        }
        if (params.minPrice !== undefined && params.minPrice !== '') {
          searchParams.set('price[gte]', params.minPrice);
        }
        if (params.maxPrice !== undefined && params.maxPrice !== '') {
          searchParams.set('price[lte]', params.maxPrice);
        }

        const queryString = searchParams.toString();
        return queryString ? `/products?${queryString}` : '/products';
      },
      providesTags: (result) =>
        result?.data?.products
          ? [
              ...result.data.products.map(({ id }) => ({ type: 'Product', id })),
              { type: 'Product', id: 'LIST' },
            ]
          : [{ type: 'Product', id: 'LIST' }],
    }),

    getProductById: builder.query({
      query: (id) => `/products/${id}`,
      providesTags: (result, error, id) => [{ type: 'Product', id }],
    }),
  }),
});

export const { useGetProductsQuery, useGetProductByIdQuery } = productsApiSlice;
