using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using dotnetapp.Models;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;

namespace dotnetapp.Data
{
    public class ApplicationDbContext : IdentityDbContext<ApplicationUser>
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> p) : base(p){}
        public DbSet<ArtSupply> ArtSupplies { get; set; }
        public DbSet<Order> Orders { get; set; }
        public DbSet<OrderItem> OrderItems { get; set; }
        public DbSet<Feedback> Feedbacks { get; set; }
        public DbSet<User> Users { get; set; }

        protected override void OnModelCreating(ModelBuilder m)
        {
            base.OnModelCreating(m);
            // User -> Orders (One-to-Many)
            m.Entity<Order>()
            .HasOne(o => o.User)
            .WithMany(u=>u.Orders)
            .HasForeignKey(o => o.UserId)
            .OnDelete(DeleteBehavior.Cascade);
            // Order -> OrderItems (One-to-Many)
            m.Entity<OrderItem>()
            .HasOne(oi => oi.Order)
            .WithMany(o => o.OrderItems)
            .HasForeignKey(oi => oi.OrderId)
            .OnDelete(DeleteBehavior.Cascade);
            // ArtSupply -> OrderItems (One-to-Many)
            m.Entity<OrderItem>()
            .HasOne(oi => oi.ArtSupply)
            .WithMany(a=>a.OrderItems)
            .HasForeignKey(oi => oi.ArtSupplyId)
            .OnDelete(DeleteBehavior.Restrict);
            // User -> Feedbacks (One-to-Many)
            m.Entity<Feedback>()
            .HasOne(f => f.User)
            .WithMany(u=>u.Feedbacks)
            .HasForeignKey(f => f.UserId)
            .OnDelete(DeleteBehavior.Cascade);
            m.Entity<Feedback>()
            .HasOne(f=>f.Order)
            .WithOne(o=>o.Feedback)
            .HasForeignKey<Feedback>(f=>f.OrderId)
            .OnDelete(DeleteBehavior.Restrict);

        }
    }
}