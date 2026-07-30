using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json.Serialization;
using System.ComponentModel.DataAnnotations;
using System.Threading.Tasks;

namespace dotnetapp.Models
{
    public class User
    {
        [Key]
        public int UserId { get; set; }
        [EmailAddress]
        public string Email {get; set; }
        public string? Password { get; set; }
        public string Username { get; set; }
        public string MobileNumber { get; set; }
        public string UserRole { get; set; }
        public string? imageUrl{get;set;}=string.Empty;
        [JsonIgnore]
        public string? IdentityUserId{get;set;}
        public ICollection<Feedback> Feedbacks=new List<Feedback>();
        public ICollection<Order> Orders=new List<Order>();
        public ApplicationUser? IdentityUser{get;set;}
    }
}