using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace dotnetapp.Models
{
    public class UserResponse
    {
        public int UserId{get;set;}
        public string Email{get;set;}
        public string Username{get;set;}
        public string MobileNumber{get;set;}
        public string UserRole{get;set;}
        public string IdentityUserId{get;set;}
        public bool EmailConfirmed{get;set;}
    }
}