import { apiSlice } from '../../services/apiSlice';

export const ordersApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    createOrder: builder.mutation({
      query: (orderPayload) => ({
        url: '/orders',
        method: 'POST',
        body: orderPayload,
      }),
      invalidatesTags: (result, error, arg) => [
        { type: 'Order', id: 'LIST' },
        { type: 'Product', id: 'LIST' },
        ...(arg?.items || []).map((item) => ({ type: 'Product', id: item.productId })),
      ],
    }),
    getMyOrders: builder.query({
      query: () => '/orders/my-orders',
      providesTags: [{ type: 'Order', id: 'LIST' }],
    }),
  }),
});

export const { useCreateOrderMutation, useGetMyOrdersQuery } = ordersApiSlice;
