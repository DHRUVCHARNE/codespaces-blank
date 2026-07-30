using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Text;
using System.Threading.Tasks;
using dotnetapp.Data;
using dotnetapp.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using Microsoft.EntityFrameworkCore;
using System.Security.Cryptography;

namespace dotnetapp.Services

{
    public class AuthService : IAuthService
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly IHttpContextAccessor _httpContextAccessor;
        private readonly RoleManager<IdentityRole> _roleManager;
        private readonly IConfiguration _configuration;
        private readonly IEmailService _emailService;
        private readonly ApplicationDbContext _context;
        public AuthService(IHttpContextAccessor httpContextAccessor, UserManager<ApplicationUser> userManager, RoleManager<IdentityRole> roleManager, IConfiguration configuration, ApplicationDbContext context, IEmailService emailService)
        {
            _userManager = userManager;
            _roleManager = roleManager;
            _configuration = configuration;
            _context = context;
            _emailService = emailService;
            _httpContextAccessor = httpContextAccessor;
        }
        public async Task<(int, string)> Registration(User model, string role)
        {
            if (role != UserRoles.Admin && role != UserRoles.User) return (0, "Role Not found");
            var exists = await _userManager.FindByEmailAsync(model.Email);
            if (exists != null)
            {
                if (!exists.EmailConfirmed)
                {
                    return (0, "Email is not verified. Please verify or resend otp");
                }
                return (0, "User already exists");
            }
            var identityUser = new ApplicationUser
            {
                UserName = model.Username,
                Email = model.Email,
                Name = model.Username,
                MobileNumber = model.MobileNumber
            };
            var result = await _userManager.CreateAsync(identityUser, model.Password);
            if (!result.Succeeded)
            {
                return (0, "User creation failed! Please check user details and try again");
            }
            var otp = await _userManager.GenerateTwoFactorTokenAsync(identityUser, TokenOptions.DefaultEmailProvider);
            if(role=="User") await _emailService.SendEmailAsync(
                identityUser.Email,
                "Verification OTP for Art Supply Store",
                GetVerificationEmail(otp)
            );
            if(role=="Admin") await _emailService.SendEmailAsync(
                _configuration["Email:Admin Email"],
                "Verification OTP for Art Supply Store",
                GetVerificationEmail(otp)
            );
            if (!await _roleManager.RoleExistsAsync(role))
            {
                await _roleManager.CreateAsync(new IdentityRole(role));
            }
            await _userManager.AddToRoleAsync(identityUser, role);
            model.Password = "";
            model.IdentityUserId = identityUser.Id;
            _context.Users.Add(model);
            await _context.SaveChangesAsync();
            return (1, "User created successfully");
        }
        public async Task<(int, string)> Login(LoginModel model)
        {
            var identityUser = await _userManager.FindByEmailAsync(model.Email);
            if (identityUser == null) return (0, "Invalid Email");
            var checkPassword = await _userManager.CheckPasswordAsync(identityUser, model.Password);
            if (!checkPassword)
            {
                return (0, "Invalid Password");
            }
            var roles = await _userManager.GetRolesAsync(identityUser);
            var claims = new List<Claim>{
                new Claim(ClaimTypes.NameIdentifier,identityUser.Id),
                new Claim(ClaimTypes.Name,identityUser.UserName),
                new Claim(ClaimTypes.Email,identityUser.Email)
            };
            foreach (var role in roles)
            {
                claims.Add(new Claim(ClaimTypes.Role, role));
            }
            if (!identityUser.EmailConfirmed)
            {
                return (0, "Please Verify your Email first");
            }
            var token = GenerateToken(claims);
            return (1, token);
        }
        private string GenerateToken(IEnumerable<Claim> claims)
        {
            var key = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(_configuration["Jwt:Key"])
            );
            var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
            var token = new JwtSecurityToken(
                issuer: _configuration["Jwt:Issuer"],
                audience: _configuration["Jwt:Audience"],
                claims: claims,
                expires: DateTime.Now.AddMinutes(double.Parse(_configuration["Jwt:ExpiryMinutes"])),
                signingCredentials: credentials
                );
            return new JwtSecurityTokenHandler().WriteToken(token);
        }
        public async Task<User?> GetUserById(int id)
        {
            Console.WriteLine($"ID: {id}");
            return await _context.Users.FirstOrDefaultAsync(x => x.UserId == id);
        }
        public async Task<User?> GetUser()
        {
            var IdentityUserId = _httpContextAccessor.HttpContext?.User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (IdentityUserId == null) return null;
            var user = await _context.Users.FirstOrDefaultAsync(u => u.IdentityUserId == IdentityUserId);
            return user;
        }
        public async Task<int?> GetUserIdByJwt()
        {
            var IdentityUserId = _httpContextAccessor.HttpContext?.User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (IdentityUserId == null) return null;
            var user = await _context.Users.FirstOrDefaultAsync(u => u.IdentityUserId == IdentityUserId);
            return user?.UserId;
        }
        public async Task<(int, string)> VerifyOtp(VerifyOtpModel model)
        {
            var user = await _userManager.FindByEmailAsync(model.Email);
            if (user == null) return (0, "User Not Found");
            var valid = await _userManager.VerifyTwoFactorTokenAsync(
                user,
                TokenOptions.DefaultEmailProvider,
                model.Otp
            );
            if (!valid) return (0, "Invalid OTP");
            user.EmailConfirmed = true;
            await _userManager.UpdateAsync(user);
            return (1, "Email Verified Successfully");

        }
        public async Task<(int, string)> ResendOtp(string email)
        {
            var user = await _userManager.FindByEmailAsync(email);

            if (user == null)
                return (0, "User not found");

            if (user.EmailConfirmed)
                return (0, "Email already verified");

            var otp = await _userManager.GenerateTwoFactorTokenAsync(
                user,
                TokenOptions.DefaultEmailProvider
            );

            await _emailService.SendEmailAsync(
                email,
                "Verification OTP for Art Supply Store",
                GetVerificationEmail(otp)
            );

            return (1, "OTP sent successfully");
        }
        
        public async Task<(int, string)> ForgotPassword(ForgotPasswordModel model)
        {
            var user = await _userManager.FindByEmailAsync(model.Email);
            if (user == null) return (0, "User not found");
            var otp = await _userManager.GenerateTwoFactorTokenAsync(
                user,
                TokenOptions.DefaultEmailProvider
            );
            await _emailService.SendEmailAsync(user.Email,
            "Reset Password OTP for Art Supply",
            GetResetPasswordEmail(otp)
            );
            return (1, "OTP Sent Successfully");
        }
        public async Task<(int, string, string)> VerifyResetOtp(
            VerifyOtpModel model
        )
        {
            var user = await _userManager.FindByEmailAsync(model.Email);
            if (user == null) return (0, "User not found", "");
            var valid = await _userManager.VerifyTwoFactorTokenAsync(
                user,
                TokenOptions.DefaultEmailProvider,
                model.Otp
            );
            if (!valid) return (0, "Invalid OTP", "");
            var token = await _userManager.GeneratePasswordResetTokenAsync(user);
            return (
                1,
                "OTP Verified",
                token
            );
        }
        public async Task<(int, string)> ResetPassword(
            ResetPasswordModel model
        )
        {
            var user = await _userManager.FindByEmailAsync(model.Email);
            if (user == null) return (0, "User not found");
            bool isSamePassword = await _userManager.CheckPasswordAsync(user,model.NewPassword);
            if(isSamePassword) return(0,"New Password cannot be the same as your previous password");
            var result = await _userManager.ResetPasswordAsync(user, model.Token, model.NewPassword);
            if (!result.Succeeded) return (0, "Password Reset Failed");
            return (
                1,
                "Password Changed Successfully"
            );
        }
        public async Task<(int, string)> ChangeEmail(ChangeEmailModel model)
        {
            var user = await _userManager.FindByEmailAsync(model.OldEmail);
            if (user == null) return (0, "User not found");
            if (user.EmailConfirmed) return (0, "Email is Already Verified");
            var exists = await _userManager.FindByEmailAsync(model.NewEmail);
            if (exists != null) return (0, "Email already exists");
            user.Email = model.NewEmail;
            user.UserName = model.NewEmail;
            var res = await _userManager.UpdateAsync(user);
            if (!res.Succeeded) return (0, "Unable to update email");
            //Updating Custom User table
            var appUser = await _context.Users.FirstOrDefaultAsync(x => x.IdentityUserId == user.Id);
            if (appUser != null)
            {
                appUser.Email = model.NewEmail;
                await _context.SaveChangesAsync();
            }
            //Generate new otp 
            var otp = await _userManager.GenerateTwoFactorTokenAsync(
                user,
                TokenOptions.DefaultEmailProvider
            );
            await _emailService.SendEmailAsync(
                user.Email,
                "Verify your Email",
                GetVerificationEmail(otp)
            );
            return (1, "Email updated successfully. New OTP Sent");
        }
        private string GetVerificationEmail(string otp)
        {
            return $@" 
<!DOCTYPE html>
<html>
<head>
    <meta charset='UTF-8'>
</head>
<body style='font-family:Arial,Helvetica,sans-serif;background-color:#f4f4f4;padding:40px;'>

<table align='center' width='600' style='background:white;border-radius:8px;padding:30px;'>

<tr>
<td align='center'>
<h1 style='color:#2c3e50;margin-bottom:5px;'>
🎨 Art Supply Store
</h1>

<p style='color:#777;'>
Email Verification
</p>
</td>
</tr>

<tr>
<td>

<p>Hello,</p>

<p>
Thank you for creating an account with
<b>Art Supply Store</b>.
</p>

<p>
Use the verification code below to verify your email address.
</p>

<div style='
background:#f7f7f7;
padding:20px;
margin:30px 0;
text-align:center;
border-radius:8px;
border:2px dashed #3498db;'>

<h1 style='
font-size:40px;
letter-spacing:8px;
margin:0;
color:#3498db;'>

{otp}

</h1>

</div>

<p>
This code is valid for
<b>10 minutes</b>.
</p>

<p>
If you did not create this account, you can safely ignore this email.
</p>

<hr>

<p style='font-size:12px;color:gray;text-align:center;'>
© 2026 Art Supply Store<br/>
This is an automated email. Please do not reply.
</p>

</td>
</tr>

</table>

</body>
</html>
";
        }
        private string GetResetPasswordEmail(string otp)
        {
            return $@" 
<!DOCTYPE html>
<html>
<head>
    <meta charset='UTF-8'>
</head>
<body style='font-family:Arial,Helvetica,sans-serif;background-color:#f4f4f4;padding:40px;'>

<table align='center' width='600' style='background:white;border-radius:8px;padding:30px;'>

<tr>
<td align='center'>
<h1 style='color:#2c3e50;margin-bottom:5px;'>
🎨 Art Supply Store
</h1>

<p style='color:#777;'>
Email Verification
</p>
</td>
</tr>

<tr>
<td>

<p>Hello,</p>

<p>
Thank you for creating an account with
<b>Art Supply Store</b>.
</p>

<p>
Use the reset code below to reset your password.
</p>

<div style='
background:#f7f7f7;
padding:20px;
margin:30px 0;
text-align:center;
border-radius:8px;
border:2px dashed #3498db;'>

<h1 style='
font-size:40px;
letter-spacing:8px;
margin:0;
color:#3498db;'>

{otp}

</h1>

</div>

<p>
This code is valid for
<b>10 minutes</b>.
</p>

<p>
If you did not create this account, you can safely ignore this email.
</p>

<hr>

<p style='font-size:12px;color:gray;text-align:center;'>
© 2026 Art Supply Store<br/>
This is an automated email. Please do not reply.
</p>

</td>
</tr>

</table>

</body>
</html>
";
        }
    }
}