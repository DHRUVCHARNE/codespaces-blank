using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json.Serialization;
using System.Threading.Tasks;
using dotnetapp.Controllers;

namespace dotnetapp.Models
{
    public class OrderItem
    {
        public int Id  {get; set;}
        public int ArtSupplyId  {get; set;}
        public int  Quantity  {get; set;}
        public decimal Price  {get; set;}
        // [JsonIgnore]
        public ArtSupply? ArtSupply  {get; set;}
        public int OrderId  {get; set;}
        
        [JsonIgnore]
        public Order? Order  {get; set;}

    }
}