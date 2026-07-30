using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using dotnetapp.Data;
using dotnetapp.Models;
using dotnetapp.Exceptions;
namespace dotnetapp.Services
{

    public class OrderService : IOrderService
    {
        private readonly ApplicationDbContext _context;
        public OrderService(ApplicationDbContext context)
        {
            _context = context;
        }
        public async Task<IEnumerable<Order>> GetAllOrdersAsync()
        {
            return await _context.Orders
            .Include(o => o.User)
            .Include(o => o.OrderItems)
            .ThenInclude(oi => oi.ArtSupply)
            .ToListAsync();
        }

        public async Task<Order> GetOrderByIdAsync(int id)
        {
            return await _context.Orders
            .Include(o=>o.Feedback)
            .Include(o => o.User)
            .Include(o => o.OrderItems)
            .ThenInclude(oi => oi.ArtSupply)
            .FirstOrDefaultAsync(o => o.Id == id);
        }

        public async Task<IEnumerable<Order>> GetOrdersByUserIdAsync(int userId)
        {
            return await _context.Orders
            .Include(o=>o.Feedback)
            .Include(o => o.User)
            .Include(o => o.OrderItems)
            .ThenInclude(oi => oi.ArtSupply)
            .Where(o => o.UserId == userId)
            .ToListAsync();
        }

        public async Task<bool> CreateOrderAsync(Order order)
        {
            decimal totalAmount = 0;

            // Order must contain at least one item
            if (order.OrderItems == null || !order.OrderItems.Any())
            {
                throw new OrderException(
                    "Order must contain at least one item");
            }


            foreach (var item in order.OrderItems)
            {
                var artSupply = await _context.ArtSupplies
                    .FirstOrDefaultAsync(x =>
                        x.Id == item.ArtSupplyId);

                if (artSupply == null)
                {
                    throw new OrderException(
                        $"ArtSupply {item.ArtSupplyId} not found");
                }

                if (artSupply.StockCount < item.Quantity)
                {
                    throw new OrderException(
                        $"Insufficient stock for {artSupply.Name}");
                }

                if (item.Quantity <= 0)
                {
                    throw new OrderException(
                        "Quantity must be greater than zero");
                }

                artSupply.StockCount -= item.Quantity;

                item.Price = artSupply.Price;

                totalAmount +=
                    item.Price * item.Quantity;
            }

            order.TotalAmount = totalAmount;

            order.Status = "Pending";

            await _context.Orders.AddAsync(order);

            await _context.SaveChangesAsync();

            return true;
        }


        public async Task<bool> UpdateOrderAsync(Order order)
        {
            var existingOrder = await _context.Orders
                .Include(o => o.OrderItems)
                .FirstOrDefaultAsync(o => o.Id == order.Id);

            if (existingOrder == null)
            {
                return false;
            }


            //Validate Status Strings 

            if (!IsValidStatus(order.Status))
            {
                throw new OrderException(
                    "Invalid order status");
            }

            //  Prevent Delivered → Cancelled

            if (existingOrder.Status == nameof(OrderStatus.Delivered) && order.Status == nameof(OrderStatus.Cancelled))
            {
                throw new OrderException(
                    "Delivered order cannot be cancelled");
            }

            //Status Transition Validation

            if (!IsValidStatusTransition(existingOrder.Status, order.Status))
            {
                throw new OrderException(
                    "Invalid status transition");
            }

            // Restore stock only once
            if (existingOrder.Status != "Cancelled" &&
                order.Status == "Cancelled")
            {
                await RestoreStockAsync(existingOrder);
            }

            existingOrder.Status = order.Status;

            await _context.SaveChangesAsync();

            return true;
        }


        public async Task<bool> DeleteOrderAsync(int id)
        {
            var order = await _context.Orders
                .Include(o => o.OrderItems)
                .FirstOrDefaultAsync(o => o.Id == id);

            if (order == null)
            {
                return false;
            }

            if (order.Status != nameof(OrderStatus.Cancelled))
            {
                await RestoreStockAsync(order);
            }

            _context.OrderItems.RemoveRange(order.OrderItems);

            _context.Orders.Remove(order);

            await _context.SaveChangesAsync();

            return true;
        }

        // added ft
        private async Task RestoreStockAsync(Order order)
        {
            foreach (var item in order.OrderItems)
            {
                var supply = await _context.ArtSupplies
                    .FindAsync(item.ArtSupplyId);

                if (supply != null)
                {
                    supply.StockCount += item.Quantity;
                }

            }

        }

        private bool IsValidStatus(string status)
        {
            return Enum.TryParse<OrderStatus>(
                status,
                true,
                out _);
        }

        private bool IsValidStatusTransition(string currentStatus, string newStatus)
        {
            switch (currentStatus)
            {
                case nameof(OrderStatus.Pending):
                    return newStatus ==
                        nameof(OrderStatus.Confirmed)
                        ||
                        newStatus ==
                        nameof(OrderStatus.Cancelled);

                case nameof(OrderStatus.Confirmed):
                    return newStatus ==
                        nameof(OrderStatus.Packed)
                        ||
                        newStatus ==
                        nameof(OrderStatus.Cancelled);

                case nameof(OrderStatus.Packed):
                    return newStatus ==
                        nameof(OrderStatus.Shipped);

                case nameof(OrderStatus.Shipped):
                    return newStatus ==
                        nameof(OrderStatus.Delivered);

                default:
                    return false;
            }
        }
    }
}
