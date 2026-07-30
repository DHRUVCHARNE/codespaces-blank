using System;
using System.Collections.Generic;
using System.Collections.Specialized;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Text.Json.Serialization;
using System.Threading.Tasks;

namespace dotnetapp.Models
{
    public class Feedback
    {
        public int FeedbackId {get;set;}
        public int UserId {get; set;}
        [JsonIgnore]
        public User? User{get; set;}
        public string FeedbackText {get; set;}

        public int Rating {get;set;}
        
        public DateTime Date {get; set;}
        [JsonIgnore]
        public Order? Order{get;set;}
        [ForeignKey("OrderId")]
        public int OrderId{get;set;}
    }
}