using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using dotnetapp.Services;
using dotnetapp.Models;

namespace dotnetapp.Services
{
    public interface IOrderService
    {

        public Task<IEnumerable<Order>> GetAllOrdersAsync();

        public Task<Order> GetOrderByIdAsync(int id);

        public Task<IEnumerable<Order>> GetOrdersByUserIdAsync(int userId);

        public Task<bool> CreateOrderAsync(Order order);

        public Task<bool> UpdateOrderAsync(Order order);

        public Task<bool> DeleteOrderAsync(int id);
        
    }
}