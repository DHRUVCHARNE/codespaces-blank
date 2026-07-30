using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using dotnetapp.Models;
using dotnetapp.Services;
using dotnetapp.Exceptions;
using Microsoft.AspNetCore.SignalR;
using dotnetapp.Hubs;

// added feature: Rate limit

namespace dotnetapp.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class OrderController : ControllerBase
    {
        /// Service dependency
        /// Controller calls service methods.
        /// Service talks to database.
        private readonly IOrderService orderServ;
        private readonly IAuthService authServ;

        private readonly IHubContext<ArtStoreTrackingHub> _hubContext;

        /// Constructor Injection
        /// ASP.NET automatically injects OrderService object
        public OrderController(IOrderService orderService, IAuthService authService, IHubContext<ArtStoreTrackingHub> hubContext)
        {
            orderServ = orderService;
            authServ = authService;
            _hubContext = hubContext;
        }

        // 1. GET ALL ORDERS
        // URL: api/order
        // Access : Admin Only

        [HttpGet]
        [Authorize(Roles = UserRoles.Admin)]
        public async Task<IActionResult> GetAllOrders()
        {
            try
            {
                var orders = await orderServ.GetAllOrdersAsync();

                return Ok(orders);
            }
            catch (OrderException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (Exception)
            {
                return StatusCode(500, "Internal Server Error");
            }
        }

        // 2. GET ORDER BY ID
        // URL: api/order/5
        // Access : Admin and User

        [HttpGet("{id}")]
        [Authorize]
        public async Task<IActionResult> GetOrderById(int id)
        {
            try
            {
                Order? order = await orderServ.GetOrderByIdAsync(id);

                if (order == null)
                {
                    return NotFound("Order Not Found");
                }

                int? uid = await authServ.GetUserIdByJwt();

                if (uid == null)
                {
                    return Unauthorized();
                }

                User? currentUser = await authServ.GetUserById(uid.Value);

                if (currentUser == null)
                {
                    return Unauthorized();
                }

                // Admin can access any order
                if (currentUser.UserRole != UserRoles.Admin &&
                   order.UserId != uid.Value)
                {
                    return Forbid();
                }

                return Ok(order);
            }
            catch (OrderException ex)
            {
                return NotFound(ex.Message);
            }
            catch (Exception)
            {
                return StatusCode(500,
                    "Internal Server Error");
            }
        }

        // 3. GET ORDERS BY USER ID
        // URL: api/order/user/1


        [HttpGet("user/{userId}")]
        [Authorize]
        public async Task<IActionResult> GetOrdersByUserId(int userId)
        {
            try
            {
                int? uid =
                    await authServ.GetUserIdByJwt();

                if (uid == null)
                {
                    return Unauthorized();
                }

                User? currentUser =
                    await authServ.GetUserById(uid.Value);

                if (currentUser == null)
                {
                    return Unauthorized();
                }

                // Normal user can only access own orders
                if (currentUser.UserRole != UserRoles.Admin &&
                   userId != uid.Value)
                {
                    return Forbid();
                }

                var orders =
                    await orderServ
                    .GetOrdersByUserIdAsync(userId);

                return Ok(orders);
            }
            catch (OrderException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (Exception)
            {
                return StatusCode(500,
                    "Internal Server Error");
            }
        }

        // 4. CREATE ORDER
        // URL: api/order
        // Access : User

        [HttpPost]
        [Authorize(Roles = UserRoles.User)]
        public async Task<IActionResult> CreateOrder([FromBody] Order order)
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    return BadRequest(ModelState);
                }

                int? uid =
                    await authServ.GetUserIdByJwt();

                if (uid == null)
                {
                    return Unauthorized();
                }

                order.UserId = uid.Value;

                order.OrderDate = DateTime.UtcNow;

                // order.Status = "Pending"; 

                bool created =
                    await orderServ
                    .CreateOrderAsync(order);

                var allOrders =
     await orderServ.GetAllOrdersAsync();

                var totalOrders =
                    allOrders.Count();

                var revenue =
                    allOrders.Sum(x => x.TotalAmount);

                await _hubContext.Clients.All.SendAsync(
                    "DashboardUpdated",
                    totalOrders,
                    revenue
                );

                await _hubContext.Clients.All.SendAsync(
    "NewOrderPlaced",
    order.Id
);


                if (!created)
                {
                    return BadRequest();
                }

                return StatusCode(
                   StatusCodes.Status201Created,
                   new
                   {
                       message = "Order Created Successfully"
                   });
            }
            catch (OrderException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (Exception)
            {
                return StatusCode(500,
                    "Internal Server Error");
            }
        }


        // 5. UPDATE ORDER
        // URL: api/order/5
        // Access : Admin

        [HttpPut("{id}")]
        [Authorize(Roles = UserRoles.Admin)]
        public async Task<IActionResult> UpdateOrder(int id, [FromBody] Order order)
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    return BadRequest(ModelState);
                }

                order.Id = id;

                bool result =
                    await orderServ.UpdateOrderAsync(order);

                if (!result)
                {
                    return NotFound("Order Not Found");
                }


                Order? updatedOrder =
    await orderServ.GetOrderByIdAsync(id);

                if (updatedOrder != null)
                {
                    await _hubContext
                        .Clients
                        .Group(updatedOrder.UserId.ToString())
                        .SendAsync(
                            "OrderStatusUpdated",
                            updatedOrder.Id,
                            updatedOrder.Status
                        );

                    await _hubContext.Clients.All.SendAsync(
"OrderUpdated",
updatedOrder.Id,
updatedOrder.Status
);

                    var allOrders =
await orderServ.GetAllOrdersAsync();

                    var totalOrders =
                        allOrders.Count();

                    var revenue =
                        allOrders.Sum(x => x.TotalAmount);

                    await _hubContext.Clients.All.SendAsync(
                        "DashboardUpdated",
                        totalOrders,
                        revenue
                    );
                }



                return Ok(new
                {
                    success = true,
                    message = "Order Updated Successfully"
                });
            }
            catch (OrderException ex)
            {
                return NotFound(ex.Message);
            }
            catch (Exception)
            {
                return StatusCode(500, "Internal Server Error");
            }
        }

        // 6. DELETE ORDER
        // URL: api/order/5
        // Access : User

        [HttpDelete("{id}")]
        [Authorize(Roles = UserRoles.User)]
        public async Task<IActionResult> DeleteOrder(int id)
        {
            try
            {
                int? userId = await authServ.GetUserIdByJwt();

                if (userId == null)
                {
                    return Unauthorized();
                }

                var order =
                    await orderServ.GetOrderByIdAsync(id);

                if (order == null)
                {
                    return NotFound("Order Not Found");
                }



                // User can delete only their own order
                if (order.UserId != userId.Value)
                {
                    return Forbid();
                }

                bool result =
                    await orderServ.DeleteOrderAsync(id);

                if (!result)
                {
                    return BadRequest();
                }

                if (result)
                {
                    var allOrders =
                        await orderServ.GetAllOrdersAsync();

                    var totalOrders =
                        allOrders.Count();

                    var revenue =
                        allOrders.Sum(x => x.TotalAmount);

                    await _hubContext.Clients.All.SendAsync(
                        "DashboardUpdated",
                        totalOrders,
                        revenue
                    );

                    // await _hubContext.Clients.Group(
                    //         userId.Value.ToString()
                    //     ).SendAsync(
                    //         "OrderCancelled",
                    //         id
                    //     );

                    await _hubContext.Clients.All.SendAsync(
                            "OrderCancelled",
                            id
                        );



                }

                return Ok(new { success = true, message = "Order Deleted Successfully" });
            }
            catch (OrderException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (Exception)
            {
                return StatusCode(500, "Internal Server Error");
            }
        }
    }
}