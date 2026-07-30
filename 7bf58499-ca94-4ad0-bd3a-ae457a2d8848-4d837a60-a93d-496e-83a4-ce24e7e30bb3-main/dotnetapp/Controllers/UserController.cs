using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using dotnetapp.Models;
using dotnetapp.Services;

// added feature: Rate limit


namespace dotnetapp.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UserController : ControllerBase
    {
        private readonly IUserService _userService;
        private readonly IAuthService _authService;

        public UserController(IUserService userService, IAuthService authService)
        {
            _userService = userService;
            _authService = authService;
        }

        [HttpGet]
        [Authorize(Roles = UserRoles.Admin)]
        public async Task<IActionResult> GetAllUsers()
        {
            var users =
                await _userService.GetAllUsersAsync();

            return Ok(users);
        }

        [Authorize]
        [HttpGet("{id}")]
        public async Task<IActionResult> GetUserById(int id)
        {
            int? uid =
                await _authService.GetUserIdByJwt();

            if (uid == null)
                return Unauthorized();

            User? currentUser =
                await _authService.GetUserById(uid.Value);

            if (currentUser == null)
                return Unauthorized();

            if (currentUser.UserRole != UserRoles.Admin &&
               uid.Value != id)
            {
                return Forbid();
            }

            var user =
                await _userService.GetUserByIdAsync(id);

            if (user == null)
                return NotFound();

            return Ok(user);
        }

        [Authorize]
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateUser(int id, [FromBody] User user)
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    return BadRequest(ModelState);
                }

                User? currentUser =
                    await GetCurrentUser();

                if (currentUser == null)
                {
                    return Unauthorized();
                }

                // Admin can update any user
                // Normal user can update only own profile

                if (currentUser.UserRole != UserRoles.Admin
                    &&
                    currentUser.UserId != id)
                {
                    return Forbid();
                }

                user.UserId = id;
         
                bool result = await _userService.UpdateUserAsync(user);

                if (!result)
                {
                    return NotFound(
                        "User not found");
                }

                return Ok(new {
                    success=true,
                    message="User updated successfully"
                });
            }
            catch (Exception ex)
            {
                return StatusCode(
                    500,
                    ex.Message);
            }
        }


        [Authorize]
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteUser(int id)
        {
            int? uid =
                await _authService.GetUserIdByJwt();

            if (uid == null)
                return Unauthorized();

            User? currentUser =
                await _authService.GetUserById(uid.Value);

            if (currentUser == null)
                return Unauthorized();

            if (currentUser.UserRole != UserRoles.Admin &&
               uid.Value != id)
            {
                return Forbid();
            }

            bool result =
                await _userService
                .DeleteUserAsync(id);

            if (!result)
                return NotFound();

            return Ok(new {
                success=true,
                message="User deleted successfully"
            });
        }

        private async Task<User?> GetCurrentUser()
        {
            int? uid =
                await _authService.GetUserIdByJwt();

            if (uid == null)
            {
                return null;
            }

            return await _authService.GetUserById(uid.Value);
        }
    }
}