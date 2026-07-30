using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using dotnetapp.Models;

namespace dotnetapp.Services
{
    public interface IAuthService
    {
        Task<(int, string)> Registration(User model, string role);
        Task<(int, string)> Login(LoginModel model);
        Task<User?> GetUserById(int id);
        Task<int?> GetUserIdByJwt();
        Task<User?> GetUser();
        Task<(int, string)> ResendOtp(string email);
        Task<(int,string)> VerifyOtp(VerifyOtpModel model);
        Task<(int,string)> ForgotPassword(ForgotPasswordModel model);
        Task<(int,string,string)> VerifyResetOtp(VerifyOtpModel model);
        Task<(int,string)> ResetPassword(ResetPasswordModel model);
        Task<(int,string)> ChangeEmail(ChangeEmailModel model);
    }
}