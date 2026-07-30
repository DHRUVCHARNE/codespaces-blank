using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using dotnetapp.Data;
using dotnetapp.Models;
using Microsoft.AspNetCore.Identity;


namespace dotnetapp.Services
{
    public class UserService : IUserService
    {
        private readonly ApplicationDbContext _context;

        private readonly UserManager<ApplicationUser> _userManager;

        public UserService(
            ApplicationDbContext context,
            UserManager<ApplicationUser> userManager)
        {
            _context = context;
            _userManager = userManager;
        }

        public async Task<IEnumerable<UserResponse>> GetAllUsersAsync()
        {
            return await _context.Users.Include(u => u.IdentityUser)
            .Select(u =>
            new UserResponse
            {
                UserId = u.UserId,
                Email = u.Email,
                Username = u.Username,
                MobileNumber = u.MobileNumber,
                UserRole = u.UserRole,
                IdentityUserId = u.IdentityUserId,
                EmailConfirmed = u.IdentityUserId != null && u.IdentityUser.EmailConfirmed
            })
            .ToListAsync();
        }

        public async Task<UserResponse?> GetUserByIdAsync(int userId)
        {
            return await _context.Users
            .Include(u => u.IdentityUser)
            .Where(u=>u.UserId==userId)
                    .Select(u =>
            new UserResponse
            {
                UserId = u.UserId,
                Email = u.Email,
                Username = u.Username,
                MobileNumber = u.MobileNumber,
                UserRole = u.UserRole,
                IdentityUserId = u.IdentityUserId,
                EmailConfirmed = u.IdentityUserId != null && u.IdentityUser.EmailConfirmed
            })
            .FirstOrDefaultAsync();
        }

        public async Task<bool> UpdateUserAsync(User user)
        {
            var existingUser = await _context.Users.FirstOrDefaultAsync(
                    u => u.UserId == user.UserId);

            if (existingUser == null)
            {
                return false;
            }



            // Only update allowed fields

            existingUser.MobileNumber = user.MobileNumber;
            existingUser.imageUrl = user.imageUrl;

            // Sync Identity table

            var identityUser =
                await _userManager.FindByIdAsync(
                    existingUser.IdentityUserId);

            if (identityUser != null)
            {

                identityUser.MobileNumber =
                    user.MobileNumber;

                var identityUpdateResult =
                    await _userManager.UpdateAsync(
                        identityUser);

                if (!identityUpdateResult.Succeeded)
                {
                    throw new Exception(
                        string.Join(",",
                        identityUpdateResult.Errors
                        .Select(e => e.Description)));
                }

                // Update password only if supplied

                if (!string.IsNullOrWhiteSpace(
                    user.Password))
                {
                    var resetToken =
                        await _userManager
                        .GeneratePasswordResetTokenAsync(
                            identityUser);

                    var passwordResult =
                        await _userManager
                        .ResetPasswordAsync(
                            identityUser,
                            resetToken,
                            user.Password);

                    if (!passwordResult.Succeeded)
                    {
                        throw new Exception(
                            string.Join(",",
                            passwordResult.Errors
                            .Select(e => e.Description)));
                    }
                }
            }

            // DO NOT UPDATE

            // existingUser.UserRole
            // existingUser.Username
            // existingUser.UserId
            // existingUser.IdentityUserId

            await _context.SaveChangesAsync();

            return true;
        }
        public async Task<bool> DeleteUserAsync(int userId)
        {
            var user =
                await _context.Users
                .FirstOrDefaultAsync(u =>
                    u.UserId == userId);

            if (user == null)
                return false;

            var identityUser =
                await _userManager.FindByIdAsync(
                    user.IdentityUserId);

            if (identityUser != null)
            {
                await _userManager
                    .DeleteAsync(identityUser);
            }

            _context.Users.Remove(user);

            await _context.SaveChangesAsync();

            return true;
        }
    }
}