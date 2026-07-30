using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using dotnetapp.Models;
using dotnetapp.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;


namespace dotnetapp.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;
        public AuthController(IAuthService authService)
        {
            _authService = authService;
        }

        [HttpPost("Register")]
        public async Task<IActionResult> Register(User model)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }
            var result = await _authService.Registration(model, model.UserRole);
            if (result.Item1 == 0) return BadRequest(result.Item2);
            return Ok(new
            {
                success = true,
                message = result.Item2
            });
            //Returns Success Message
        }


            [HttpPost("Login")]
            public async Task<IActionResult> Login(LoginModel model)
            {
                if (!ModelState.IsValid)
                {
                    return BadRequest(ModelState);
                }
                var result = await _authService.Login(model);
                if (result.Item1 == 0)
                {
                    return Unauthorized(result.Item2);
                }
                return Ok(new
                {
                    Token = result.Item2
                });
            //Returns JWT 
        }
        [Authorize(Roles = UserRoles.Admin)]
        [HttpGet("UserById/{id}")]
        public async Task<IActionResult> GetUserById([FromRoute] int id)
        {
            User? u = await _authService.GetUserById(id);
            if (u == null) return NotFound();
            return Ok(u);
        }
        [Authorize]
        [HttpGet]
        public async Task<IActionResult> GetUser()
        {
            User? u = await _authService.GetUser();
            if (u == null) return NotFound();
            return Ok(u);
        }

        [HttpPost("verify-email")]
        public async Task<IActionResult> VerifyEmail(VerifyOtpModel model)
        {
            var res = await _authService.VerifyOtp(model);
            if (res.Item1 == 0) return BadRequest(res.Item2);
            return Ok(new { otp = res.Item2 });
        }
        [HttpPost("resend-otp")]
        public async Task<IActionResult> ResendOtp([FromBody] ResendOtpModel model)
        {
            var result = await _authService.ResendOtp(model.Email);

            if (result.Item1 == 0)
            {
                return BadRequest(new
                {
                    message = result.Item2
                });
            }

            return Ok(new
            {
                message = result.Item2
            });
        }
        [HttpPost("forgot-password")]
        public async Task<IActionResult> ForgotPassword(ForgotPasswordModel model)
        {
            var res = await _authService.ForgotPassword(model);
            if (res.Item1 == 0) return BadRequest(res.Item2);
            return Ok(new
            {
                success = true,
                message = res.Item2
            });
        }
        [HttpPost("verify-reset-otp")]
        public async Task<IActionResult> VerifyResetOtp(VerifyOtpModel model)
        {
            var res = await _authService.VerifyResetOtp(model);
            if (res.Item1 == 0) return BadRequest(res.Item2);
            return Ok(new
            {
                success = true,
                token = res.Item3
            });
        }

        [HttpPost("reset-password")]
        public async Task<IActionResult> ResetPassword(ResetPasswordModel model)
        {
            var res = await _authService.ResetPassword(model);
            if (res.Item1 == 0) return BadRequest(res.Item2);
            return Ok(new
            {
                success = true,
                message = res.Item2
            });
        }
        [HttpPut("change-email")]
        public async Task<IActionResult> ChangeEmail(ChangeEmailModel model)
        {
            var res = await _authService.ChangeEmail(model);
            if (res.Item1 == 0) return BadRequest(res.Item2);
            return Ok(
                new
                {
                    success = true,
                    message = res.Item2
                }
            );
        }
    }
}